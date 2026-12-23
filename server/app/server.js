const { error, timeStamp } = require("console");
const e = require("express");
const express = require("express");
const { readFileSync, writeFile, chownSync, lstatSync, copyFile } = require("fs");
const fs = require("fs").promises;
const path = require("path");
const { json } = require("stream/consumers");
const { body, validationResult, param } = require("express-validator");
const app = express();
const PORT = 4000;
const cors = require("cors");
const { match } = require("assert");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const {logger, EventTypes} = require('./modules/EventLogger/event_logger.js');
const eventBus = require("./modules/eventBus.js");

const playedmaps = path.join(__dirname, "api", "played_maps.json");
const matchup = path.join(__dirname, "api", "matchup.json");
const maps = path.join(__dirname, "api", "maps.json");
const heros = path.join(__dirname, "api", "heros.json");
const players = path.join(__dirname, "api", "players.json");
const rot_text = path.join(__dirname,"api", "rot_text.json");
const sm_report = path.join(__dirname,"api","reports", "sm_report.json");
const team_dir = path.join(__dirname, "api", "teams");
const caster = path.join(__dirname,"api","caster.json");
const stream_conf = path.join(__dirname,"api","stream_config.json");
const past_matchups = path.join(__dirname,"api","past_matchups");
const interview = path.join(__dirname,"api","interview.json");
const mappool = path.join(__dirname, "api", "mappool.json");
const btm = path.join(__dirname,"api","manual_inserts");

//Univeral paths
const uv_matchup = path.join(__dirname,"api","universal","uv_matchup.json");

//Database connection scripts
const getDB = require("./modules/prediction/create_pred_from_db.js");
const init_insertDB = require("./modules/prediction/pipeline_run_ff.js");
const init_DB = require("./modules/prediction/create_new_db.js");
const get_next_pred = require("./modules/prediction/gen_week_pred.js");
const getWrapped = require("./modules/prediction/wrapped/getwrapped.js");
const { type } = require("os");

// AUTH SYS
const auth = require("./modules/auth/read_db.js");
const rateLimit = require("express-rate-limit");
const loginLimiter = rateLimit({
  windowMs: 15*60*1000,
  limit:15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {error: "Rate Limit reached"}
})
const DUMMY_HASH = bcrypt.hashSync(crypto.randomBytes(16).toString('hex'),12);
const JWT_SECRET = process.env.JWT_SECRET;
// if(!JWT_SECRET||JWT_SECRET.length<32){
//   throw new Error("JWT SECRET missing or too short");
// }


let map_data;
let ban_data;
let matchupCache ={};
let playedMapsCache = {};
let playersCache ={};
let matchupLog=[];
let streamConfCache;
let uv_matchupCache ={};
let lastMtime_playedMaps = 0;
let lastMtime_matchup = 0;
let lastMtime_players = 0;
let lastMtime_streamConf = 0;
let lastMtime_uv_matchup =0;


// AUTH FUNCTIONS

function reqAuth(req,res,next){
  const header = req.get("authorization")||"";
  const [scheme, token] = header.split(" ");
  if(scheme !== "Bearer" || !token){
    return res.status(401).json({error: "Missing bearer token"});
  }

  try{
    req.user = jwt.verify(token, process.env.JWT_SECRET, {algorithms: ["HS256"]});
    next();
  } catch{
    res.status(401).json({error: "Invalid or expired token"});
  }
}

const reqRole = (...roles) =>(req,res,next)=> roles.includes(req.user.role)?next(): res.status(403).json({error: "Forbidden"});

///////////////

app.use(express.json());
app.use(express.static(path.join(__dirname, "p"))); 
app.set("trust proxy", 1); //trust nginx

const corsOptions={
  origin: ["https://overlay.robsizockt.de", "https://cast.robsizockt.de", "http://cast.localhost", "http://overlay.localhost", "https://play.toornament.com"]
};

// Keep track of all connected SSE clients
const clients = new Set();

const loaddata = async () => {
  const map_raw = await fs.readFile(maps, "utf8");
  map_data = JSON.parse(map_raw);

  const ban_raw = await fs.readFile(heros, "utf8");
  ban_data = JSON.parse(ban_raw);
};

loaddata();


// Function to broadcast data to all connected clients
const broadcast = (data) => {
  const message = `data: ${JSON.stringify(data)}\n\n`;
  for (const res of clients) {
    res.write(message);
  }
};


const pollUVmatchup = async ()=>{
  try{
    const stats = await fs.stat(uv_matchup);
    if(stats.mtimeMs !== lastMtime_uv_matchup && stats.size > 0){
      const content = await fs.readFile(uv_matchup,"utf8");
      uv_matchupCache = JSON.parse(content);
      lastMtime_uv_matchup = stats.mtimeMs;
      broadcast({type: "UVmatchupUpdate", payload: uv_matchupCache});
    }
  }catch (err){
console.error("Error reading matchup.json: ". err)
  }

};
setInterval(pollUVmatchup, 500);

const pollStreamConf = async ()=>{
  try{
    const stats = await fs.stat(stream_conf);
    if(stats.mtimeMs !== lastMtime_streamConf && stats.size > 0){
      const content = await fs.readFile(stream_conf,"utf8");
      streamConfCache = JSON.parse(content);
      lastMtime_streamConf = stats.mtimeMs;
      broadcast({type: "streamConfUpdate", payload: streamConfCache});
    }
  }catch (err){
console.error("Error reading matchup.json: ". err)
  }

};
setInterval(pollStreamConf, 300);

const pollMatchup = async ()=>{
  try{
    const stats = await fs.stat(matchup);
    if(stats.mtimeMs !== lastMtime_matchup && stats.size > 0){
      const content = await fs.readFile(matchup,"utf8");
      matchupCache = JSON.parse(content);
      lastMtime_matchup = stats.mtimeMs;
      broadcast({type: "matchupUpdate", payload: matchupCache});
    }
  }catch (err){
console.error("Error reading matchup.json: ". err)
  }

};
setInterval(pollMatchup, 300);

const pollPlayers = async ()=>{
  try{
    const stats = await fs.stat(players);
    if(stats.mtimeMs !== lastMtime_players && stats.size > 0){
      const content = await fs.readFile(players,"utf8");
      playersCache = JSON.parse(content);
      lastMtime_players = stats.mtimeMs;
      broadcast({type: "playersUpdate", payload: playersCache});
    }
  }catch (err){
console.error("Error reading matchup.json: ". err)
  }

};
setInterval(pollPlayers, 300);



// Single poll interval
const pollPlayedMaps = async () => {
  try {
    const stats = await fs.stat(playedmaps);
    if (stats.mtimeMs !== lastMtime_playedMaps && stats.size > 0) {
      const content = await fs.readFile(playedmaps, "utf8");
      playedMapsCache = JSON.parse(content);
      lastMtime_playedMaps = stats.mtimeMs;
      broadcast({type: "playedMapsUpdate", payload: playedMapsCache}); // send to all SSE clients
    }
  } catch (err) {
    console.error("Error reading played_maps.json:", err);
  }
};
setInterval(pollPlayedMaps, 200);

eventBus.on("newLoggedEvent",(event)=>{
  console.log("Event recived: " + event.event);
  broadcast({type: "newLoggedEvent", payload: event});
})


// SSE endpoint just sends cached data
// SSE endpoint just sends cached data
app.get("/api/update/stream",cors(corsOptions), (req, res) => {
  // SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  res.write(":\n\n");
  clients.add(res);

  // Send initial data
  res.write(`data: ${JSON.stringify({type: "playedMapsUpdate", payload: playedMapsCache})}\n\n`);

  // --- Heartbeat / keep-alive ---
  const heartbeat = setInterval(() => {
    res.write(":\n\n"); // colon = SSE comment, no effect on client
  }, 2000); // every 2 seconds (adjust below your Nginx timeout, e.g., 4s for 5s read_timeout)

  // Clean up when client disconnects
  req.on("close", () => {
    clearInterval(heartbeat);
    clients.delete(res);
  });
});

// GET endpoint just returns the cache
app.get("/api/played_maps", (req, res) => {
  res.json(playedMapsCache);
});

// POST endpoint updates cache and writes to disk
//WILL FAIL IF REQUEST HAS A BODY, security reasons
app.post("/api/played_maps/new", async (req, res) => {
  try {
    if (Object.keys(req.body || {}).length > 0)
      return res
        .status(400)
        .json({ error: "Modified boddy detected, hi nick" });

    const keys = Object.keys(playedMapsCache).map(Number);
    const latestKey = Math.max(...keys);

    if(!playedMapsCache[latestKey].name) return res.status(500).json({error: "New Empty map allready exists"});

    const entryKey = latestKey + 1;
    if (!entryKey) return res.status(400).json({ error: "Missing key" });

    if (playedMapsCache[entryKey])
      return res.status(400).json({ error: "Key allready exists" });

    playedMapsCache[entryKey] = {
      key: entryKey,
      name: "",
      image: "",
      type: "",
      ban_red: "",
      ban_red_name: "",
      ban_blue: "",
      ban_blue_name: "",
      score_blue: "0",
      score_red: "0",
      picked_by : 0,
    };
    delete playedMapsCache[entryKey].key;

    if(entryKey>1){
      const last_m = playedMapsCache[latestKey];
      if(last_m.score_blue>last_m.score_red){
        playedMapsCache[entryKey].picked_by = 2;
        logger.log(EventTypes.MAP_WON, {team:matchupCache.blue});
      } else if(last_m.score_blue<last_m.score_red){
        playedMapsCache[entryKey].picked_by = 1;
        logger.log(EventTypes.MAP_WON, {team:matchupCache.red});
      } else if(last_m.score_blue==last_m.score_red){
        playedMapsCache[entryKey].picked_by = last_m.picked_by;
        logger.log(EventTypes.MAP_DRAWN, {});
      }
    }

    await fs.writeFile(
      playedmaps,
      JSON.stringify(playedMapsCache, null, 2),
      "utf8"
    );

 //calculates the new score of the matchup
    let blue = 0;let red = 0;
    for (key in playedMapsCache) {

      let s1 = parseInt(playedMapsCache[key].score_blue);
      let s2 = parseInt(playedMapsCache[key].score_red);

      if (s1 == s2) {
      }
      if (s1 > s2) {
        blue++;
      }
      if (s1 < s2) {
        red++;
      }
    }
    let update = { blue_score: blue, red_score: red };

    


    const data = await fs.readFile(matchup, "utf8");
    const json = JSON.parse(data);
    const updated = { ...json, ...update };

    await fs.writeFile(matchup, JSON.stringify(updated, null, 2), "utf8");



    res.status(201).json({ status: "ok", latest: playedMapsCache[entryKey] + updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update played_maps.json" });
  }
});

//PUT endpoint updates targeted Object
//will block
app.put(
  "/api/played_maps/:id",
  [
    //Test for amount of keys, returns if not 1 key
    body().custom((value) => {
      const keys = Object.keys(value);
      if (keys.length !== 1) {
        console.log(keys.length);
        throw new Error("Invalid amount of Keys");
      }
      return true;
    }),
    //checks if the entered value of a key is a number, returns if not
    body().custom((value) => {
      const [key] = Object.values(value);
      if (Number.isNaN(key)) {
        throw new Error("Entered key value is NaN", value);
      }
      return true;
    }),
    //checks if key exists in cache or is played maps
    body().custom((value) => {
      const [key] = Object.keys(value);
      if (!(key in playedMapsCache[1])) {
        if (key === "map") {
          return true;
        }
        if (key === "ban") {
          return true;
        }
        throw new Error(
          `Invalid key. '${key}' does not exist in playedMapsCache`
        );
      }
      return true;
    }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log(errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const entryKey = req.params.id;
      console.log(req.body);
      try {
        if (!parseInt(entryKey))
          return res.status(403).json({ error: "recived id is NaN" });
      } catch (error) {
        res.status(403).json({ error: "recived id is NaN" });
        console.error(
          "Recived key in /api/played_maps/:id was not properly escaped",
          entryKey
        );
      }
      if (!playedMapsCache[entryKey]) {
        return res
          .status(404)
          .json({ error: `Entry not found ${playedMapsCache[entryKey]}` });
      }

      const [key] = Object.keys(req.body);
      const value = req.body[key];
      //will search map by id and retruns the img path and map name
      if (key === "map") {
        const lookupdata = map_data[value];
        if (!lookupdata)
          return res.status(404).json({ error: `Map not found ${value}` });

        playedMapsCache[entryKey].name = lookupdata.name;
        playedMapsCache[entryKey].image = lookupdata.path;
        playedMapsCache[entryKey].type = lookupdata.type;

        switch (playedMapsCache[entryKey].picked_by){
          case 0:
            logger.log(EventTypes.MAP_PICK,{team:"SYSTEM", map:lookupdata.name, img_path:lookupdata.path});
            break;
          case 1:
            logger.log(EventTypes.MAP_PICK,{team:matchupCache.blue, map:lookupdata.name, img_path:lookupdata.path});
            break;
          case 2:
            logger.log(EventTypes.MAP_PICK,{team:matchupCache.red, map:lookupdata.name, img_path:lookupdata.path});
            break;
          default:
            logger.log(EventTypes.MAP_PICK,{team:"UNKNOWN", map:lookupdata.name, img_path:lookupdata.path});
            break;
        }
      //  log("","pickedMap",value); //how do i detect wich team picked or where??????
      } else if (key === "ban") {
        // checks "ban" for regex pattern, if correct and team is either 1 = blue or 2 = red it will look up the given data
        const regex = /^team:\s*(\d+)\s+hero:\s*(\d+)$/;
        const match = req.body.ban.match(regex);
        if (!match)
          return res.status(400).json({ error: "recived syntax not correct" });

        let t_hero;
        let path_hero;
        if (Number(match[1]) === 1) {
          playedMapsCache[entryKey].ban_blue_full = ban_data[match[2]].path_full || "";
          playedMapsCache[entryKey].ban_blue_type = ban_data[match[2]].role;
          path_hero = playedMapsCache[entryKey].ban_blue = ban_data[match[2]].path;
          t_hero = playedMapsCache[entryKey].ban_blue_name = ban_data[match[2]].name;
          logger.log(EventTypes.HERO_BAN,{team:matchupCache.blue, hero:t_hero, img_path:path_hero});
        } else if (Number(match[1]) === 2) {
          playedMapsCache[entryKey].ban_red_full = ban_data[match[2]].path_full || "";
          playedMapsCache[entryKey].ban_red_type = ban_data[match[2]].role;
          path_hero = playedMapsCache[entryKey].ban_red = ban_data[match[2]].path;
          t_hero = playedMapsCache[entryKey].ban_red_name = ban_data[match[2]].name;
          logger.log(EventTypes.HERO_BAN,{team:matchupCache.red, hero:t_hero, img_path:path_hero});

        } else {
          return res.status(400).json({ error: "Recived invalid team id" });
        }
      } else {
        playedMapsCache[entryKey] = {
          ...playedMapsCache[entryKey],
          ...req.body,
        };
        delete playedMapsCache[entryKey].key;
      }

      await fs.writeFile(
        playedmaps,
        JSON.stringify(playedMapsCache, null, 2),
        "utf8"
      );
      res.status(201).json({ staus: "ok", latest: playedMapsCache[entryKey] });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Could not edit played_maps.json" });
    }
  }
);

// POST: add or sustract 1 from the given team score on a given map (legacy: put played_maps:/id)
app.post("/api/played_maps/:id/:team/:action", [],async(req,res)=>{
  try{
    const entryKey = req.params.id;
    const op = req.params.action;
    const team = req.params.team;

    if (!parseInt(entryKey))
      return res.status(403).json({ error: "recived id is NaN" });

    if(op == "add"){
      if(team == "blue") {
        let tmp = parseInt(playedMapsCache[entryKey].score_blue) + 1;
        playedMapsCache[entryKey].score_blue = tmp.toString(10);
        logger.log(EventTypes.SET_MAP_SCORE, {team: "blue", score: tmp});
      } else if (team == "red"){
           let tmp = parseInt(playedMapsCache[entryKey].score_red) + 1;
        playedMapsCache[entryKey].score_red = tmp.toString(10);
        logger.log(EventTypes.SET_MAP_SCORE, {team: "red", score: tmp});
      }
    }
        if(op == "sub"){
      if(team == "blue") {
        let tmp = parseInt(playedMapsCache[entryKey].score_blue) - 1;
         if(tmp < 0) tmp = 0;
        playedMapsCache[entryKey].score_blue = tmp.toString(10);
        logger.log(EventTypes.SET_MAP_SCORE, {team: "blue", score: tmp});
      } else if (team == "red"){
        let tmp = parseInt(playedMapsCache[entryKey].score_red) - 1;
        if(tmp < 0) tmp = 0;
        playedMapsCache[entryKey].score_red = tmp.toString(10);
        logger.log(EventTypes.SET_MAP_SCORE, {team: "red", score: tmp});
      }
    }

    await fs.writeFile(
      playedmaps,
      JSON.stringify(playedMapsCache, null, 2),
      "utf8"
    );

    res.status(201).json({status:"ok"});
  } 
  catch(err){
      console.error(err);
      res.status(500).json({ error: "Operation Failed" });
  };
});

// GET: maps.json asynchronously
app.get("/api/maps", async (req, res) => {
  try {
    const content = await fs.readFile(maps, "utf8");
    res.json(JSON.parse(content));
  } catch (err) {
    console.error("Error reading maps.json:", err);
    res.status(500).json({ error: "Could not read maps.json" });
  }
});
app.get("/maps", async (req, res) => {
  try {
    const content = await fs.readFile(maps, "utf8");
    res.json(JSON.parse(content));
  } catch (err) {
    console.error("Error reading maps.json:", err);
    res.status(500).json({ error: "Could not read maps.json" });
  }
});

// GET: heros.json asynchronously
app.get("/api/heros", async (req, res) => {
  try {
    const content = await fs.readFile(heros, "utf8");
    res.json(JSON.parse(content));
  } catch (err) {
    console.error("Error reading heros.json:", err);
    res.status(500).json({ error: "Could not read heros.json" });
  }
});

//GET matchup.json
app.get("/api/matchup", async (req, res) => {
  try {
    const content = await fs.readFile(matchup, "utf8");
    res.json(JSON.parse(content));
  } catch (err) {
    res.status(500).json({ error: "Could not read matchup.json" });
  }
});

//POST matchup.json
app.post("/api/matchup", [], async (req, res) => {
  try {
    const data = req.body;
    await fs.writeFile(matchup, JSON.stringify(data, null, 2), "utf8");
    res.status(200).json({ status: "ok", latest: data });
  } catch (err) {
    res.status(500).json({ error: "Could not update matchup.json" });
  }
});


// MATCHUP API START

app.post("/played_maps/deletelast",[],async(req,res)=>{
  try{
    let content = JSON.parse(await fs.readFile(playedmaps, "utf8"));
    let keys = Object.keys(content).map(Number);
    let highest = Math.max(...keys);
    if(highest === 1 || highest == null || highest == undefined) 
      return res.status(500).json({ error: "Could not delete Last" });
    delete content[highest];
    await fs.writeFile(playedmaps, JSON.stringify(content, null, 2), "utf8");
    res.status(200).json({ status: "ok"});
  }catch (err) {
    res.status(500).json({ error: "Could not delete Last" });
  }
})


// MATCHUP API END



//Safe Call for calculating map score, does not require any body
app.put("/api/matchup", [], async (req, res) => {
  const op = req.query.op;
  try {

    let update = {};

    if(op === "swap"){
      if(matchupCache["switched"] === 1)
      {
        update = {switched: 0};
        logger.log(EventTypes.SWAP_SIDES,{});
      };
      if(matchupCache["switched"]=== 0)
      {
        update = {switched: 1};
        logger.log(EventTypes.SWAP_SIDES,{});
      };
    }
    else if(op === "calc"){
    //calculates the new score of the matchup
          let blue = 0;let red = 0;
    for (key in playedMapsCache) {

      let s1 = parseInt(playedMapsCache[key].score_blue);
      let s2 = parseInt(playedMapsCache[key].score_red);


      if (s1 == s2) {
      }
      if (s1 > s2) {
        blue++;
      }
      if (s1 < s2) {
        red++;
      }
    }
    update = { blue_score: blue, red_score: red };
  }
  else{
    update = req.body;
  }  

    const data = await fs.readFile(matchup, "utf8");
    const json = JSON.parse(data);
    const updated = { ...json, ...update };

    await fs.writeFile(matchup, JSON.stringify(updated, null, 2), "utf8");
    res.status(200).json({ status: "ok", latest: updated });
  } catch (err) {
    res.status(500).json({ error: "Could not update matchup.json" });
  }
});

//POST matchup.json + resets cards // used for new matchup
app.post("/api/new_matchup", [
  //tests if keys do exist in matchup
 body().custom((value) => {
      const [key] = Object.keys(value);
      if (!(key in matchupCache)) {
        throw new Error(
          `Invalid key. '${key}' does not exist in playedMapsCache`
        );
      }
      return true;
    }),

], async (req, res) => {
  try {
    const mdata = JSON.parse( await fs.readFile(matchup, "utf8"));
    const pdata = JSON.parse(await fs.readFile(playedmaps,"utf8"));
    const old_data = {"matchup": mdata,"playedmaps":pdata};
    const date = new Date();
    const sdate = date.toString();
    let name = sdate.split(" GMT");
    name[0] = name[0].replaceAll(" ","_").replaceAll(":","_");
    const file = path.join(past_matchups,name[0]+".json");
    await fs.writeFile(file,JSON.stringify(old_data, null, 2),"utf8");

    const update = { blue_score: 0, red_score: 0 };
    
    const updated = { ...mdata, ...update };

    await fs.writeFile(matchup, JSON.stringify(updated, null, 2), "utf8");

    //resets map cards
    try {
      const reset = JSON.stringify({
        1: {
          name: "",
          image: "",
          ban_red: "",
          ban_red_name: "",
          ban_blue: "",
          ban_blue_name: "",
          score_blue: "0",
          score_red: "0",
          picked_by: 0,
        },
      });
      await fs.writeFile(playedmaps, reset, null, 2);
    } catch (error) {
      console.log("could not reset");
    }

    logger.clear();
    
    res.status(200).json({ status: "ok", latest: data });
  } catch (err) {
    res.status(500).json({ error: "Could not update matchup.json" });
  }
});

app.get("/api/players", async (req,res) => {
try{
  const data = await fs.readFile(players, "utf8");
  res.json(JSON.parse(data)); 
}catch (error){
  res.status(500).json({error: "Could not read players.json"})
}
})

app.post("/api/players", [], async (req, res) => {
  try {
    const data = req.body;
    await fs.writeFile(players, JSON.stringify(data, null, 2), "utf8");
    res.status(200).json({ status: "ok", latest: data });
  } catch (err) {
    res.status(500).json({ error: "Could not update matchup.json" });
  }
});

app.put("/api/players/:team/:id", [], async (req, res) =>{
   const key = Object.keys(req.body);
try{
const {team,id} = req.params;
const update = req.body;
  let teamdata = playersCache[team];
  if (!teamdata) {
    return res.status(404).json({ error: "Team not found" });
  }


  const player = teamdata.find(p => p.id === parseInt(id, 10));
  if (!player) {  
    if(Object.keys(req.body).length === 0){
       teamdata[teamdata.length] = { id: parseInt(id),name: "",main: "",role: "",extra: ""};
    }else{
         return res.status(404).json({ error: "Player not found" });
    }
  }
  if(Object.keys(req.body).length !== 0)
{  if(key == "main"){
    const id = update[key];
    player[key] = ban_data[id].path;
  }else{
    player[key] = update[key];
  }}
teamdata.sort((a,b)=>a.id-b.id);
await fs.writeFile(players, JSON.stringify(playersCache, null, 2), "utf8");
 res.status(200).json({ status: "ok", latest: update});
}catch(err){
      res.status(500).json({ error: "Could not update players.json" });
}
})

app.delete("/api/players/:team/:id", [], async (req, res) =>{
try{
const {team,id} = req.params;
  let teamdata = playersCache[team];
  if (!teamdata) {
    return res.status(404).json({ error: "Team not found" });
  }

  const player = teamdata.length >= parseInt(id, 10);
  if (!player) {   
    return res.status(404).json({ error: "Player not found" });
  }

  teamdata.splice(parseInt(id, 10)-1,1);

    await fs.writeFile(players, JSON.stringify(playersCache, null, 2), "utf8");
     res.status(200).json({ status: "ok", latest: update});
}catch(err){
   res.status(500).json({ error: "Could not update players.json" });
}

})

app.get("/api/rot_text",[],async (req,res)=>{
  try{
  const data = await fs.readFile(rot_text, "utf8");
  res.json(JSON.parse(data)); 
}catch (error){
  console.log(error);
  res.status(500).json({error: "Could not read players.json"})
}
})

app.get("/api/reports/sm_report",[],async (req,res)=>{
  try{
  const data = await fs.readFile(sm_report, "utf8");
  res.json(JSON.parse(data)); 
}catch (error){
  console.log(error);
  res.status(500).json({error: "Could not read sm_report.json"})
}
})


//START TEAM API
/* 
* Returns all json files (Teams) inside of team_dir
* strips the .json file ending
*/
app.get("/teams",[],async (req,res)=>{
  try{
    const files = await fs.readdir(team_dir);
    files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    let data = files.filter(f=>f.endsWith(".json")).map(f=> path.parse(f).name);
    data.splice(0,1);
    res.json(data);
  } catch(error){
      res.status(500).json({error: "Something went terrible wrong, check if folder exists."});
  }
})

/**
* Tries to create a New team file
* will error if the file allready exists (which should not be possible / safeguard only)
* wont return 0_Prefab
*/
app.post("/team/new",[],async(req,res)=>{
  try{
     const files = await fs.readdir(team_dir);
     files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
     const id = parseInt( await JSON.parse(await fs.readFile(path.join(team_dir, files.at(-1)))).id) + 1;
     const name = id + "_NewTeam.json";


    try{
      await fs.access( path.join(team_dir, name), fs.constants.F_OK, (err)=>{throw err});
    } catch (err){
      if(err.code!== "ENOENT"){ throw err}

    }
    let data = await JSON.parse(await fs.readFile(path.join(team_dir, "0_PREFAB.json")));
    data.id = id;
    
    await fs.writeFile(path.join(team_dir, name), JSON.stringify(data, null, 2),"utf8");


    

     res.status(201).json({status: "ok"});
    
  } catch(err){
    res.status(500).json({error: `could not create team`, reason:  err });
  }
})

/**
 * Replaces the given team data, does check for any not allowed params
 * does not edit 0_PREFAB
 */
app.put("/team/:id",[

param("id").isInt({min:1}),

body().custom(items=>{
  const allowedFiles = ["id", "name", "name_short", "logo", "players"];
    const invalid = Object.keys(items).filter(k=>!allowedFiles.includes(k));
    if(invalid.length) throw new Error(`Unexpected Fields ${invalid.join(", ")}`);
  return true;
}),

body("id").exists().isInt({min:1}),
body("name").exists().isString(),
body("name_short").exists().isString(),
body("logo").exists().isURL(),
body("players").isArray({min:5, max: 10}).withMessage("Amount of Players may only be between 5 and 10"),
body("players.*.id").exists().isInt({min:1}),
body("players.*.name").exists().isString(),
body("players.*.main_id").exists().isInt({min:0}),
body("players.*.role").exists().isString(),
body("players.*.extra").exists().isString(),

body("players").custom(items=>{
  const allowedFiles = ["id", "name", "main_id", "role", "extra"];
  for(const item of items){
    const invalid = Object.keys(item).filter(k=>!allowedFiles.includes(k));
    if(invalid.length) throw new Error(`Unexpected Fields ${invalid.join(", ")}`);
  }
  return true;
})

],async(req,res)=>{
//error check
  const errors = validationResult(req);
  if(!errors.isEmpty()){
    return res.status(400).json(errors.array());
  }

  async function fileExists(path) {
    try {
      await fs.access(path.join(team_dir, path));
      return true;
    } catch {
      return false;
    }
  }

  try{
    const id = parseInt(req.params.id);
    const rec_data = req.body;
    const files = await fs.readdir(team_dir);
    files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const filepath = path.join(team_dir, files[id]);

    if(fileExists(filepath)){
      let team_cache = await JSON.parse( await fs.readFile(filepath, "utf8"));
      
      if(team_cache.id != rec_data.id) throw {code: 409, message: "recived tampered file"};
      await fs.writeFile(filepath, JSON.stringify(rec_data, null, 2), "utf8");

    } 
    try{
      let team_cache = await JSON.parse( await fs.readFile(filepath, "utf8"));
      let name_cach = `${req.params.id}_${team_cache.name_short}.json`;
      await fs.rename(filepath, path.join(team_dir, name_cach));
    }catch{}

    res.status(200).json({status: "ok"});
  }catch (err){
    res.status(err.code || 500).json({error: err.message || "Internal Server Error: Something went wrong"});
  }
})

/**
 * returns the actuall data of a requested team as long as it exists
 */
app.get("/team/:id",[
  param("id").isInt({min: 1})
],async(req,res)=>{
  const errors = validationResult(req);
  if(!errors.isEmpty()){
    return res.status(400).json(errors.array());
  }
async function fileExists(path) {
    try {
      await fs.access(path.join(team_dir, path));
      return true;
    } catch {
      return false;
    }
  }

  try{
    const id = parseInt(req.params.id);
    const files = await fs.readdir(team_dir);
    files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const filepath = path.join(team_dir, files[id]);

if(fileExists(filepath))res.status(200).json(await fs.readFile(filepath,"utf8"));
  }catch (err){
    res.status(500).json({error: err});
  }
})

//END TEAM API

//START CASTER API
app.get("/casters",[],async(req,res)=>{

    try {
    const content = await fs.readFile(caster, "utf8");
    res.json(JSON.parse(content));
  } catch (err) {
    res.status(500).json({ error: "Could not read caster.json" });
  }

})

app.put("/caster/:id",[
  param("id").isInt({min:1, max:3}),
  body("id").exists().isInt({min:1}),
  body("name").exists().isString(),
  body("social").exists().isString(),
  body("social_ico").exists().isString()
],async(req,res)=>{
  const errors = validationResult(req);
  if(!errors.isEmpty()){
    return res.status(400).json(errors.array());
  }
  try{
    const data = await fs.readFile(caster, "utf8");
    let newdata = JSON.parse(data);
    newdata[req.params.id] = req.body;
    await fs.writeFile(caster, JSON.stringify(newdata, null, 2), "utf8");
     res.status(201).json({status:"ok"});
  }catch (err){
    res.status(500).json({error: err});
  }
})
//END CASTER API

//START INTERVIEW API

app.get("/interview",[],async(req,res)=>{
  try{
    const data = await fs.readFile(interview, "utf8");
    res.json(JSON.parse(data)); 
  }catch (error){
    console.log(error);
    res.status(500).json({error: "Could not read interview.json"})
  }
})

app.post("/interview",[

body().custom(items=>{
  const allowedFiles = ["name", "team", "role", "team_img"];
    const invalid = Object.keys(items).filter(k=>!allowedFiles.includes(k));
    if(invalid.length) throw new Error(`Unexpected Fields ${invalid.join(", ")}`);
  return true;
}),

  body("name").exists().isString(),
  body("team").exists().isString(),
  body("role").exists().isString(),
  body("team_img").exists().isString()
],async(req,res)=>{
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

const data = req.body;

try{
  await fs.writeFile(interview, JSON.stringify(data,null,2),"utf8");
  res.status(201).json({status:"ok"});
}catch(err){
  res.status(500).json({error:"Internal server error"});
}

})

//END INTERVIEW API

//START STREAM CONFIG API
app.post("/stconf/set/:target/:id",[
  param("id").isInt(),
  param("target").isString(),
  body().custom((value, { req }) => {
    if (req.body && Object.keys(req.body).length > 0) {
      throw new Error('Request body is not allowed');
    }
    return true;
  })
],async(req,res)=>{
const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }


const target = req.params.target;
const id = parseInt(req.params.id);


  async function fileExists(path) {
    try {
      await fs.access(path.join(team_dir, path));
      return true;
    } catch {
      return false;
    }
  };


if(target=="first_team"||target=="second_team"){
  //set streamconfig to id
  try{
    let side;
    if(target=="first_team") side="blue";
    if(target=="second_team") side="red";
    let conf =  JSON.parse(await fs.readFile(stream_conf,"utf8"));

    conf[target] = id;

    await fs.writeFile(stream_conf, JSON.stringify(conf,null,2), "utf8");

  let players_data =  JSON.parse(await fs.readFile(players,"utf8"));
  let matchup_data =  JSON.parse(await fs.readFile(matchup,"utf8"));

    
    const files = await fs.readdir(team_dir);
    files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const filepath = path.join(team_dir, files[id]);
    let team;
    if(fileExists(filepath)){ team= JSON.parse(await fs.readFile(filepath,"utf8"));
      players_data[side] = team["players"];
      for(let player of players_data[side]){
        const mainid = player.main_id;
        if(mainid==0) continue;
        player.main = ban_data[mainid].path;
      }
      if(target=="first_team"){
      matchup_data.blue = team.name;
      matchup_data.blue_logo = team.logo;
      matchup_data.blue_short = team.name_short;
      }
      else if(target=="second_team"){
      matchup_data.red = team.name;
      matchup_data.red_logo = team.logo;
      matchup_data.red_short = team.name_short;
      }
      await fs.writeFile(players, JSON.stringify(players_data,null,2),"utf8");
      await fs.writeFile(matchup, JSON.stringify(matchup_data,null,2),"utf8");

      return res.status(201).json({status: "ok"});
    }
return res.status(500).json({error: "Team could not be loaded"});
    


  }catch (err){
    res.status(500).json({error: "something went terrible wrong", code: err});
  }
}
})

app.put("/stconf/update",[],async(req,res)=>{
  try{
  const data = req.body;
  const stconf = JSON.parse(await fs.readFile(stream_conf,"utf8"));
  let stfconf_new;
  stfconf_new = {...stconf, ...data};
  if(data.inf_txt!=null && !data.inf_txt.length){
    const fallback = {inf_txt:["Folgt uns auf","Instagram, threads: @akgamingkempten","X/Twitter: @akgamingev","twitch"]};
  stfconf_new = {...stconf,...fallback};
  }
      
  await fs.writeFile(stream_conf,JSON.stringify(stfconf_new,null,2),"utf8");
  res.status(201).json({status:"ok"}); 
  }catch (err){
    res.status(500).json({error:err});
  }
})


app.get("/stconf",[],async(req,res)=>{
   try {
    const content = await fs.readFile(stream_conf, "utf8");
    res.json(JSON.parse(content));
  } catch (err) {
    res.status(500).json({ error: err });
  }
});

// END STREAM CONFIG API

// START EVENT LOGGER API

app.get("/events",[],async(req,res)=>{
  try{
    const data = logger.getEvents();
    res.json(data);
  }catch (err){
    res.status(500).json({error: err});
  }
})


// END EVENT LOGGER API

// START UNIVERSAL API

app.get("/uv/matchup",[],async(req,res)=>{
  try{
    const content = await fs.readFile(uv_matchup,"utf8");
    res.json(JSON.parse(content));
  }catch (err){
    res.status(500).json({error: err});
  }
});

app.put("/uv/matchup/:op/:target",[],async(req,res)=>{

  const target = req.params.target;
  const op = req.params.op;
  const data = req.body;


  switch (op) {
    case "add":
      if(target == "blue"){
        uv_matchupCache["blue_score"]++;
      } else if(target =="red"){
        uv_matchupCache["red_score"]++;
      } 
    break;
    
    case "sub":
      if(target == "blue"){
        uv_matchupCache["blue_score"]>0 ? uv_matchupCache["blue_score"]--: uv_matchupCache["blue_score"]=0;
        
      } else if(target =="red"){
        uv_matchupCache["red_score"]>0 ? uv_matchupCache["red_score"]--: uv_matchupCache["red_score"]=0;
      } 
    break;
    
    case "setlogo":
      if(target == "blue"){
        uv_matchupCache["blue_logo"]=data.payload;
      } else if(target =="red"){
        uv_matchupCache["red_logo"]=data.payload;
      } 
    break;
    
    case "setshort":
      if(target == "blue"){
        uv_matchupCache["blue_short"]=data.payload;
      } else if(target =="red"){
        uv_matchupCache["red_short"]=data.payload;
      } 
    break;

    case "setname":
      if(target == "blue"){
        uv_matchupCache["blue"]=data.payload;
      } else if(target =="red"){
        uv_matchupCache["red"]=data.payload;
      } 
    break;
    
    case "swap":
      uv_matchupCache["switched"]==1 ? uv_matchupCache["switched"]=0 : uv_matchupCache["switched"]=1;
    break;
    
  
    default:
      res.status(500).json({error: "incorrect request"});
      break;
  }
  try{
     await fs.writeFile(uv_matchup, JSON.stringify(uv_matchupCache,null,2),"utf8");
  } catch (err){ res.status(500).json({error: err})};
  res.status(201).json({status: "ok"});
})


// END UNIVERSAL API


// START PREDICTION DATABASE CALLS

// swap back to get when data does come from SSE cache
app.get("/pred/predict_outcome/:t1/:t2/:map",[
],async(req,res)=>{

  try{ 
    const data = req.params;
    const season = "wise_26";

    let t1_id = await getDB.getTeamIDbyKurz("db","readonly_user","readonly_password",season, data.t1);
    let t2_id = await getDB.getTeamIDbyKurz("db","readonly_user","readonly_password",season, data.t2);
    const content = await getDB.getPrediction("db","readonly_user","readonly_password", season, data.map,t1_id,t2_id,data.t1_score||0,data.t2_score||0,data.prev_won || 0);
    const send = {
      map_name: content.map_name,
      team1_kurz: content.team1_kurz, 
      team1_logo: content.team1_logo,
      team2_kurz: content.team1_kurz, 
      team2_logo: content.team1_logo,
      team1_win_probability: content.team1_win_probability,
      team2_win_probability: content.team2_win_probability,
      confidence : content.confidence
    }
    res.json(content);
  } catch (err){
    res.status(500).json({error: err});
  }
})

// predict the outcome of the currently selected map/matchup of prodtool
app.get("/pred/predict_current",[],async(req,res)=>{
  try{
    const season = "wise_26"
    let t1_id = await getDB.getTeamIDbyKurz("db","readonly_user","readonly_password",season, matchupCache.blue_short);
    let t2_id = await getDB.getTeamIDbyKurz("db","readonly_user","readonly_password",season, matchupCache.red_short);
    let t1_score = matchupCache.blue_score;
    let t2_score = matchupCache.red_score;
    let picked_by = Object.values(playedMapsCache).at(-1).picked_by;
    if(matchupCache.switched === 1)
      {
        [t1_id,t2_id] = [t2_id,t1_id];
        [t1_score,t2_score]=[t2_score,t1_score];
        if(picked_by ==1){
          picked_by =2;
        }else if (picked_by==2){
          picked_by =1;
        }
      }
    const map = Object.values(playedMapsCache).at(-1).name.toLowerCase().replace(" ","_").replace(":","").replace("'","_");
    if(map==""||map==undefined){
      res.status(500).json({error:"No Map selected"});
      return;
    }
    
    const content = await getDB.getPrediction("db","readonly_user","readonly_password",season,map,t1_id,t2_id,t1_score,t2_score,picked_by);
    res.json(content);
  } catch (err){
    res.status(500).json({error: err});
  }
})

app.get("/pred/power_rating/:db/:map",
[],async(req,res)=>{
  try{
    let {db,map} = req.params;
    //Get teamrating of PREFIRE (for kjell / Tulow)
    if (db =="pf") {db = "prefire_clone";}
    const savemap=map.toLowerCase().replaceAll(" ","_").replace(":","").replace("'","_").replace("ö","oe");
    const content = await getDB.getAllTeamRatings("db","readonly_user","readonly_password",db,savemap);
    //res.json(JSON.parse(content));
    res.json(content);
  } catch (err){
    res.status(500).json({error:err.message});
  }
})




app.get("/pred/IDV/:id/:season",[],async(req,res)=>{
  try{
  const id = req.params.id;
  const season = req.params.season;
  const content = await getDB.getTeamDetails("db","readonly_user","readonly_password",season,id);
  res.json(content);
  } catch (err){
    res.status(500).json({error:err});
  }
})

app.get("/pred/teamlist",[],async(req,res)=>{
  try{
    const season = "wise_26";
    const content = await getDB.getTeamList("db","readonly_user","readonly_password",season);
    res.json(content);
  }catch (err){
    res.status(500).json({error:err});
  }
})

app.get("/pred/maplist",[],async(req,res)=>{
  try{
    const season = "wise_26";
    const content = await getDB.getMapList("db","readonly_user","readonly_password",season);
    res.json(content);
  }catch (err){
    res.status(500).json({error:err});
  }
})

app.post("/pred/runupdate/:id", [],async(req,res)=>{
  try{
    let db = req.params.id;
    if (db =="pf") {db = "prefire_clone";}
    if(db == "latest") {db = "wise_26";}
    init_insertDB.update(db);
    res.status(200).json({ status: "ok"});
  } catch (err){
    res.status(500).json({ error:err });
  }
})

app.get("/pred/getTimestamp/:id",[],async(req,res)=>{
   try{
  const id = req.params.id;
  const content = await getDB.getTimestamp("db","readonly_user","readonly_password",id);
  res.json(content);
  } catch (err){
    res.status(500).json({error:err});
  }
})

app.post("/regen",  async(req,res)=>{
  try{
      await init_insertDB.createNew()
      res.status(200).json({ status: "ok"});
  } catch (err){
    res.status(500).json({ error:err });
  }
})


app.get("/next_week",async(req,res)=>{
  try{
    const data = await get_next_pred.Gen_Pred("prefire_clone");
    res.status(200).json(data);
  } catch (err){
    res.status(500).json({ error:err });
  }
})

//this script is deactivated until i know how to have users authenticate themselfs
//only activeate it when you need to initialise the DB

// app.get("/pred/fast_forward",[],async(req,res)=>{
//   try{
//      init_insertDB.createAll();
//     res.status(200).json({ status: "ok", latest: data });
//   } catch (err){
//     res.status(500).json({ error:err });
//   }
// })

app.post("/pred/create_db",[],async(req,res)=>{
 
  try{
    const data = req.body;
    console.log(req.body,req.headers);
    await init_DB.createDatabaseWithReadonly(data.database);
    console.log("database: "+data.database);
    res.status(200).json({ status: "ok", latest: data });
  } catch (err){
    res.status(500).json({ error:err, latest: data });
  }
})

app.post("/pred/rerun",[],async(req,res)=>{
  try{
    await init_DB.dropDB("wise_26");
    await init_DB.createDatabaseWithReadonly("wise_26");
    res.status(102);
    await init_insertDB.createNew();
    res.status(200).json({status:"ok"});
  } catch(err){
    res.status(500).json({ error:err});
  }
})

// app.post("/pred/create_db/ff",[],async(req,res)=>{
//   try{
//     await init_DB.createDatabaseWithReadonly("wise_24");
//     await init_DB.createDatabaseWithReadonly("sose_25");
//     await init_DB.createDatabaseWithReadonly("wise_25");
//     await init_DB.createDatabaseWithReadonly("sose_26");
//     await init_DB.createDatabaseWithReadonly("wise_26");
//     res.status(200).json({ status: "ok" });
//   } catch (err){
//     res.status(500).json({ error:err });
//   }
// })

// END PREDICTION DATABASE CALLS


// START AUTH API

app.post('/login',loginLimiter, async(req,res)=>{
  const {username, password}= req.body ||{};
  if(typeof username!=="string" || typeof password !== "string"){
    return res.status(400).json({error: "Bad request"});
  }
  let user = await auth.findUser(username);
  const ok = await bcrypt.compare(password, user ? user.pass_hash : DUMMY_HASH);

  if(!user || !user.active || !ok){
    return res.status(401).json({error:"Invalid"});
  }

  const token = jwt.sign({sub: user.id, role: user.role}, process.env.JWT_SECRET,{expiresIn: "12h"});
  res.json({token});
})

app.get('/me/admin',reqAuth,reqRole("admin"),async(req,res)=>{
 res.status(200).json({status: "ok"});
})

app.get('/me/previs',reqAuth,reqRole("previs"),async(req,res)=>{
 res.status(200).json({status: "ok"});
})

// END AUTH API


// START RULESET / MAPPOOL API

app.get("/mappool",async(req,res)=>{
  const mappool_copy = await fs.readFile(mappool, "utf8");
  return res.json(JSON.parse(mappool_copy));
})

app.post("/mappool/:action",async(req,res)=>{
  const action = req.params.action;
  const {map_id}=req.body; 
  const mappool_copy = JSON.parse(await fs.readFile(mappool, "utf8"));
  if(action==="add"){
    const map = map_data[map_id];
    const maptype = map.type.toLowerCase();
    if(mappool_copy[maptype]==null){
      mappool_copy[maptype]=[];
    }
    for(let m of mappool_copy[maptype]){
      if(m.id == map_id)
        return res.status(500).json({"error":"Map allready added"});
    }
    mappool_copy[maptype].push({...map,"id":map_id});
    console.log(mappool_copy);
    
    await fs.writeFile(mappool,JSON.stringify(mappool_copy,null,2),"utf-8");
    return res.status(200).json({"status":"ok"});
    
  } else if(action ==="remove"){
    const map = map_data[map_id];
    const maptype = map.type.toLowerCase();
    for( let i =0; i< mappool_copy[maptype].length;i++){
      let m = mappool_copy[maptype][i];
      if(m.id == map_id){
        mappool_copy[maptype].splice(i,1);
         await fs.writeFile(mappool,JSON.stringify(mappool_copy,null,2),"utf-8");
        return res.status(200).json({"status":"ok"});
      }
    }
  return res.status(500).json({"error":"no Map to delete"});
  }
  res.status(500).json({});
})

app.get("/rs/gamemode",async(req,res)=>{
  let data ={"1":{"type":"First to","name":"FT1"},"2":{"type":"First to","name":"FT2"},"3":{"type":"First to","name":"FT3"},"4":{"type":"First to","name":"FT4"}};
  res.json(data);
})

app.post("/rs/gamemode/:action",async(req,res)=>{
    const action = req.params.action;
    const {id}=req.body; 
    try{
    const conf = JSON.parse(await fs.readFile(stream_conf,"utf8"));
    if(action=="set"){
      conf.ruleset.max_score=id;
      conf.ruleset.gamemode=`FT${id}`;
      await fs.writeFile(stream_conf, JSON.stringify(conf,null,2), "utf8");
      return res.status(200).json({"status":"ok"});
    }
    } catch (err){
      return res.status(500).json({"error":err});
    }
    res.status(500).json({});
})

app.post("/rs/banrules/:action",async(req,res)=>{
    const action = req.params.action;
    const {id}=req.body;
    try{
      const conf = JSON.parse(await fs.readFile(stream_conf,"utf8"));
      if(action=="toggle"){
        const val = conf.ruleset.bans[Object.keys(conf.ruleset.bans)[id]];
        if(val){
          conf.ruleset.bans[Object.keys(conf.ruleset.bans)[id]] = false;
        } else{
          conf.ruleset.bans[Object.keys(conf.ruleset.bans)[id]] = true;
        }
        await fs.writeFile(stream_conf, JSON.stringify(conf,null,2), "utf8");
        return res.status(200).json({"status":"ok"});
      }
    } catch(err){
      return res.status(500).json({"error":err});
    }
    res.status(500).json({});
})

// END RULESET / MAPPOOL API



// START BETTER TOORNAMENT

function toApiResponse(array, params = new URLSearchParams()) {
  const offset = Math.max(0, Number(params.get("offset")) || 0);

  const limit = params.has("limit")
    ? Math.max(0, Number(params.get("limit")) || 0)
    : array.length;

  const items = array.slice(offset, offset + limit);

  return {
    items,
    range: {
      offset,
      length: items.length,
      total: array.length
    }
  };
}

app.get("/groups/:toornament_id",cors(corsOptions),async(req,res)=>{
  const tId = req.params.toornament_id;
  const file_loc = path.join(btm,tId,"groups.json");
  const data = await JSON.parse(await fs.readFile(file_loc,"utf-8"));
  res.status(200).json(toApiResponse(data));

})

app.get("/rankings/:toornament_id/:groupid",cors(corsOptions),async(req,res)=>{
  const tId = req.params.toornament_id;
  const gId = req.params.groupid;
  const file_loc = path.join(btm,tId,"rankings.json");
  const data = await JSON.parse(await fs.readFile(file_loc,"utf-8"));
  let filtered = [];
  for (var rank of data){
    if(rank.ranking.group.id == gId){
      filtered.push(rank);
    }
  }
  res.status(200).json(toApiResponse(filtered));

})

app.get("/matches/:toornament_id/:groupid",cors(corsOptions),async(req,res)=>{
  const tId = req.params.toornament_id;
  const gId = req.params.groupid;
  const file_loc = path.join(btm,tId,"matches.json");
  const data = await JSON.parse(await fs.readFile(file_loc,"utf-8"));
  let filtered = [];
  for (var match of data){
    if(match.group.id == gId){
      filtered.push(match);
    }
  }
  res.status(200).json(toApiResponse(filtered));

})

// END BETTER TOORNAMENT

// START WRAPPED API

app.get("/wrapped/teamcolors",reqAuth,reqRole("previs"),async(req,res)=>{
    try{
  const details = await getWrapped.getColors("wise_26");
  res.json(details);
  }
  catch(error){
      res.status(500).json({error: error.message});
  }
})

app.get("/wrapped/:team",reqAuth,reqRole("previs"),async(req,res)=>{
    
  try{
    console.log(decodeURIComponent(req.params.team).toUpperCase());
  const id = await getDB.getTeamIDbyKurz("db","readonly_user","readonly_password","wise_26",decodeURIComponent(req.params.team));
  const details = await getWrapped.get(id,"wise_26");
  res.json(details);
  }
  catch(error){
      res.status(500).json({error: error.message});
  }
})

app.post("/wrapped/",reqAuth,reqRole("previs"),async(req,res)=>{  
  try{
  const details = await getWrapped.create("wise_26",map_data);
  res.json(details);
  }
  catch(error){
      res.status(500).json({error: "Something went terrible wrong, check if folder exists."});
  }
})
//END WRAPPED API

app.listen(PORT, '0.0.0.0', () => console.log(`Server is listening on ${PORT}`));

