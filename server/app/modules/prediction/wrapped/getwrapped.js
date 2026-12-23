//TODO
// create table
// get played maps, maps won, maps lost, percentage won lost
// get best worst map
// get name, kurz logo, get color from logo
// get ranking, rating
// get fulow data

const { Client, Pool } = require("pg");
const Glicko2 = require("../glicko.js");
const getDB = require("../create_pred_from_db.js");
const {getDominantColor} = require("./dominantColor.js");
const AVG_MAP_MINUTES = {
  control: 11,
  escort: 15,
  hybrid: 15,
  push: 11,
  flashpoint: 12,
  clash: 12
};
const DEFAULT_MINUTES = 12;

let pool = new Pool();

async function createTable() {
  
   await pool.query(`CREATE TABLE IF NOT EXISTS wrapped_cache (
  team_id     text PRIMARY KEY,

  team_name   text NOT NULL,
  team_tag    text NOT NULL,
  season      text NOT NULL,
  color       text NOT NULL,
  logo_url    text,

  main_source text NOT NULL,
  main_rank   int  NOT NULL,
  main_of     int  NOT NULL,
  main_rating int  NOT NULL,

  -- up to 3 community rankings, NULL = unused
  extra1_source text, extra1_rank int,
  extra2_source text, extra2_rank int,
  extra3_source text, extra3_rank int,

  played int NOT NULL,
  wins   int NOT NULL,
  losses int NOT NULL,

  best_name  text, best_type  text, best_url  text, best_w  int, best_l  int,
  worst_name text, worst_type text, worst_url text, worst_w int, worst_l int,

  history_source text,
  history_days   int[],
  history_rating real[],
  history_rank   int[]
);

CREATE TABLE IF NOT EXISTS wrapped_cache_stats (
  team_id    text NOT NULL REFERENCES wrapped_cache ON DELETE CASCADE,
  pos        int  NOT NULL,
  top        text NOT NULL,
  stat       text NOT NULL,
  stat_count text NOT NULL,
  bottom     text NOT NULL,
  bg_url     text,
  PRIMARY KEY (team_id, pos)
);`)
}

async function saveWrapped(row,stats) {
  const cols = Object.keys(row); // from your code, never from user input
  const params = cols.map((_, i) => `$${i + 1}`);
  const updates = cols
    .filter(c => c !== 'team_id')
    .map(c => `${c} = EXCLUDED.${c}`);

    const client = await pool.connect();
  try{
    await client.query('BEGIN');
    await client.query(
      `INSERT INTO wrapped_cache (${cols.join(', ')})
      VALUES (${params.join(', ')})
      ON CONFLICT (team_id) DO UPDATE SET ${updates.join(', ')}`,
      Object.values(row)
      );
    await client.query('DELETE FROM wrapped_cache_stats WHERE team_id = $1',[row.team_id]);
    for (const [pos,s] of stats.entries()){
      await client.query(
        `INSERT INTO wrapped_cache_stats (team_id, pos, top, stat, stat_count, bottom, bg_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [row.team_id, pos, s.top, s.stat, s.stat_count, s.bottom, s.bg_url]
      );
    }
    await client.query('COMMIT');
  }
  catch (err){
    await client.query('ROLLBACK');
    throw err;
  }
  finally{
    client.release();
  }
  
}

async function fillAll(season,maps) {
  const fulow_hist_rating = await (await fetch("https://fulow.app/data/RobsiZockt/WiSe26_27/team_rating.json")).json();
  const fulow_hist_ranking = await(await fetch("https://fulow.app/data/RobsiZockt/WiSe26_27/team_placement.json")).json();
  const { rows } = await pool.query('SELECT id FROM teams');
  for (const { id } of rows) {
    try {
      const {row, stats} = await fillDB(id,season,maps,fulow_hist_rating[id],fulow_hist_ranking[id]);
      await saveWrapped(row,stats);
    } catch (err) {
      console.error(`Team ${id} failed:`, err.stack);
    }
  }
}

function buildHistory(fhRanking, fhRating) {
  const ranking = [...(fhRanking?.history ?? [])]
    .map(({ matchday, overall_rank }) => ({ day: Number(matchday), rank:overall_rank }))
    .sort((a, b) => a.day - b.day);

  const ratingByDay = new Map(
    (fhRating?.history ?? []).map(({ matchday, rating }) => [Number(matchday), rating])
  );

  const days = [];
  const ratings = [];
  const ranks = [];
  let last = null; // last known rating, carried forward

  for (const { day, rank } of ranking) {
    if (ratingByDay.has(day)) last = ratingByDay.get(day);
    days.push(day);
    ranks.push(rank);
    ratings.push(last); // null only if no rating exists before the first ranking day
  }

  return { days, ratings, ranks };
}

async function fillDB(teamid,season,maps,fh_rating, fh_ranking) {
    const list = await getDB.getTeamDetails("db","readonly_user","readonly_password",season,teamid);
    const teamDetails = Object.fromEntries(list.map(({ txt, value }) => [txt, value]));

  const teamRes = await pool.query(
    `SELECT name, logo_id, customfieldvalues_teamkurzel AS kurz
       FROM teams WHERE id = $1`,
    [teamid]
  );

  const rankRes = await pool.query(
    `SELECT rating, rank, total
       FROM (
         SELECT team_id,
                rating,
                RANK() OVER (ORDER BY rating DESC)::int AS rank,
                COUNT(*) OVER ()::int AS total
           FROM team_rating
       ) ranked
      WHERE team_id = $1`,
    [teamid]
  );

  const mapRes = await pool.query(
    `SELECT ms.map,
            COUNT(*) FILTER (WHERE msr.result = 'win')::int  AS w,
            COUNT(*) FILTER (WHERE msr.result = 'loss')::int AS l
       FROM match_set_results msr
       JOIN match_sets ms ON ms.id = msr.match_set_id
      WHERE msr.participant_id = $1
        AND ms.map IN ($2, $3)
      GROUP BY ms.map`,
    [teamid, teamDetails.best_map, teamDetails.worst_map]
  );

  const playedMaps = await pool.query(
      `SELECT ms.map,
          COUNT(*)::int AS amount
     FROM match_set_results msr
     JOIN match_sets ms ON ms.id = msr.match_set_id
    WHERE msr.participant_id = $1
    GROUP BY ms.map
    ORDER BY amount DESC, ms.map`,
  [teamid]
  )

  const firstmaps = await pool.query(
  `SELECT ms.id            AS match_set_id,
          ms.match_id,
          ms.set_number,
          ms.map,
          own.score        AS own_score,
          opp.score        AS opp_score,
          opp.participant_id AS opponent_id,
          t.name           AS opponent_name
     FROM match_set_results own
     JOIN match_sets ms         ON ms.id = own.match_set_id
     JOIN match_set_results opp ON opp.match_set_id = ms.id
                               AND opp.participant_id <> own.participant_id
     LEFT JOIN teams t          ON t.id = opp.participant_id
    WHERE own.participant_id = $1
    ORDER BY ms.id ASC
    LIMIT 1`,
  [teamid]
);
const firstMap = firstmaps.rows[0] ?? null;



  const team = teamRes.rows[0];
  const main = rankRes.rows[0];
  if (!team || !main) throw new Error(`No data for team ${teamid}`);

  const record = name => mapRes.rows.find(r => r.map === name) ?? { w: 0, l: 0 };
  const best = record(teamDetails.best_map);
  const worst = record(teamDetails.worst_map);

  const mapsByName = new Map(Object.values(maps).map(m => [m.name.toLowerCase().replaceAll(" ","_").replace(":","").replace("'","_").replace("ö","oe"), m]));
  const played = Number(teamDetails.maps_won) + Number(teamDetails.maps_lost);
  const winrate = played > 0 ? Math.round((Number(teamDetails.maps_won) / Number(played)) * 100) : 0;
  const hist = buildHistory(fh_ranking,fh_rating);

  let played_min = 0;
  for (const row of playedMaps.rows) {
    const type = mapsByName.get(row.map)?.type.toLowerCase();               // e.g. 'control'
    const minutes = AVG_MAP_MINUTES[type] ?? DEFAULT_MINUTES;
    played_min += minutes * row.amount;
  }

  const color = await getDominantColor(  team.logo_id
      ? `https://play.toornament.com/media/file/${team.logo_id}/logo_large`
      : null)

  const row = {
    team_id: String(teamid),
    team_name: team.name,
    team_tag: team.kurz,
    color: color,
    season: "Winter 2026/27",
    logo_url: team.logo_id
      ? `https://play.toornament.com/media/file/${team.logo_id}/logo_large`
      : null,
    main_source: "Funny Team Power Rating",
    main_rating: Math.round(main.rating),
    main_rank: main.rank,
    main_of: main.total,
    played: played,
    wins: teamDetails.maps_won,
    losses: teamDetails.maps_lost,
    best_name: mapsByName.get(teamDetails.best_map)?.name,
    best_type: mapsByName.get(teamDetails.best_map)?.type,
    best_url: mapsByName.get(teamDetails.best_map)?.path,
    best_w: best.w,
    best_l: best.l,
    worst_name: mapsByName.get(teamDetails.worst_map)?.name,
    worst_type: mapsByName.get(teamDetails.worst_map)?.type,
    worst_url: mapsByName.get(teamDetails.worst_map)?.path,
    worst_w: worst.w,
    worst_l: worst.l,
    extra1_source: "FULOW",
    extra1_rank: fh_ranking.current_overall_rank,
    history_source: "FULOW",
    history_days: hist.days,
    history_rating: hist.ratings,
    history_rank: hist.ranks,
  };

  const stats = [
    { top:"Hello",stat:`${team.name}`, stat_count: "", bottom: "how's it going?"},
    { top:"Remember your First map?",stat:`${firstMap.map}`, stat_count: "", bottom: `against '${firstMap.opponent_name}' ,it went ${firstMap.own_score}-${firstMap.opp_score} ${firstMap.own_score>firstMap.opp_score?". What a Start":""}`},
    { top: "This season you played", stat: "Maps", stat_count: String(played), bottom: `${played>50? "That's a lot of Maps":"Not to bad"}` },
    { top:"That is",stat:"Min", stat_count: String(played_min), bottom: "Spent fighting on average"},
    { top: "You had a Winrate of", stat: `%`, stat_count: String(winrate), bottom: `${teamDetails.maps_won} wins, ${teamDetails.maps_lost} losses${winrate>80?", damn":""}` },
    { top: "You perform the best on",stat: `${ mapsByName.get(teamDetails.best_map)?.name}`, stat_count:"", bottom:`with a ${(best.w/(best.w+best.l)*100).toFixed(1)}% winrate`, bg_url:`${mapsByName.get(teamDetails.best_map)?.path}`},
    { top: "You could not stop thinking about",stat: `${ mapsByName.get(playedMaps.rows[0].map)?.name}`, stat_count:"", bottom:`and played it ${playedMaps.rows[0].amount} times`},
    { top: "Maybe your next scrim should be",stat: `${ mapsByName.get(teamDetails.worst_map)?.name}`, stat_count:"", bottom:`just saying`},
    { top:"You where Rated",stat:"Place", stat_count: String(main.rank), bottom: "by me"},
    { top:"And",stat:"Place", stat_count: String(fh_ranking.current_overall_rank), bottom: "by FULOW"},
    { top: "Thank you for this season, it was",stat: `SIMPLY LOVELY`, stat_count:"", bottom:`no matter your Ranking, keep fighting and glhf`},
  ];
return {row, stats};
}

async function createData(season,maps) {
    pool = new Pool({
    host: "db",
    port: 5432,
    user: "admin",
    password: "secretpassword",
    database: season,
    })
   await createTable();
    await fillAll(season,maps);

}

async function getData(teamid,season) {
    pool = new Pool({
    host: "db",
    port: 5432,
    user: "readonly_user",
    password: "readonly_password",
    database: season,
    })
    
      const [team, stats] = await Promise.all([
    pool.query('SELECT * FROM wrapped_cache WHERE team_id = $1', [teamid]),
    pool.query(
      `SELECT top, stat, stat_count, bottom, bg_url
         FROM wrapped_cache_stats WHERE team_id = $1 ORDER BY pos`,
      [teamid]
    )
  ]);
  const r = team.rows[0];
  if (!r) return null;

  const points = values =>
    (r.history_days ?? []).map((day, i) => ({ day, value: values[i] }));

  const map = (p, kind, color) =>
    ({ kind, color, name: r[`${p}_name`],url: r[`${p}_url`], type: r[`${p}_type`], w: r[`${p}_w`], l: r[`${p}_l`] });

  return {
    team: { name: r.team_name, tag: r.team_tag, season: r.season, color: r.color, logoUrl: r.logo_url },
    rankings: {
      main: { source: r.main_source, rank: r.main_rank, of: r.main_of, rating: r.main_rating },
      extra: [1, 2, 3]
        .map(n => ({ source: r[`extra${n}_source`], rank: r[`extra${n}_rank`] }))
        .filter(e => e.source)
    },
    record: { played: r.played, wins: r.wins, losses: r.losses },
    maps: [map('best', 'BEST MAP', '#35a652'), map('worst', 'WORST MAP', '#ca4b5d')],
    history: {
      source: r.history_source,
      rating: points(r.history_rating),
      rank: points(r.history_rank)
    },
    stats: stats.rows
  };
}

async function getColors(season){
      pool = new Pool({
    host: "db",
    port: 5432,
    user: "readonly_user",
    password: "readonly_password",
    database: season,
    })
    const colors = await pool.query("SELECT team_tag, team_name, color FROM wrapped_cache");
    return colors.rows;
}


module.exports.get = getData;
module.exports.create = createData;
module.exports.getColors = getColors;