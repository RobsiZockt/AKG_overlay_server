// Sample of what GET /api/wrapped/[team] returns
const series = (values) => values.map((value, i) => ({ day: 1 + i * 7, value }));

export default {
  team: { name: 'Placeholder Esports', tag: 'PHE', season: 'Winter 2026/27', color: '#00a2d9', logoUrl: null },
  rankings: {
    main: { source: 'Funny Team Power Rating', rank: 7, of: 80, rating: 1684 },
    extra: [{ source: 'Tulow Comunity Rating', rank: 5 }, { source: 'FULOW', rank: 9 }]
  },
  record: { played: 24, wins: 15, losses: 9 },
  maps: [
    { kind: 'BEST MAP', color: '#35a652', name: 'Lijiang Tower', type: 'Control', w: 4, l: 0 },
    { kind: 'WORST MAP', color: '#ca4b5d', name: 'Midtown', type: 'Hybrid', w: 1, l: 4 }
  ],
  history: {
    source: 'FULOW',
    rating: series([1500, 1542.5, 1521, 1588, 1630.2, 1611, 1662, 1704.8]),
    rank: series([24, 19, 21, 16, 12, 13, 11, 9])
  },
  stats: [
    { top: 'You have played', stat: 'Maps', stat_count: "24", bottom: 'That’s above average' },
    { top: 'You have won', stat: '%', stat_count: "63", bottom: 'of your maps' }
  ]
};
