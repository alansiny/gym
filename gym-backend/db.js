import oracledb from "oracledb";

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

const dbConfig = {
  user: "gym_user",
  password: "1234",   // the one you set earlier
  connectString: "localhost:1521/XEPDB1"
};

export async function getConnection() {
  return await oracledb.getConnection(dbConfig);
}
