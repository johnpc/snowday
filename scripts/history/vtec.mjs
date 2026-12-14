/** VTEC phenomena.significance → the NWS product name and the model's alert weight (mirror of src/features/model/alertWeights.ts). */
export const ALERT_BY_VTEC = {
  "BZ.W": { name: "Blizzard Warning", points: 4.0 },
  "IS.W": { name: "Ice Storm Warning", points: 4.0 },
  "WS.W": { name: "Winter Storm Warning", points: 2.5 },
  "EC.W": { name: "Extreme Cold Warning", points: 2.5 },
  "WC.W": { name: "Wind Chill Warning", points: 2.5 },
  "LE.W": { name: "Lake Effect Snow Warning", points: 2.5 },
  "WW.Y": { name: "Winter Weather Advisory", points: 1.0 },
  "WS.A": { name: "Winter Storm Watch", points: 0.8 },
  "CW.Y": { name: "Cold Weather Advisory", points: 0.5 },
  "WC.Y": { name: "Wind Chill Advisory", points: 0.5 },
  "ZR.Y": { name: "Freezing Rain Advisory", points: 1.2 },
  "EC.A": { name: "Extreme Cold Watch", points: 0.5 },
};
