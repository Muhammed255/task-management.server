import { DataSource } from "typeorm";
import { configService } from "./config.service"

const config = async () => {
  return await configService.getTypeOrmConfig()
}

const initializeDataSource = async () => {
  const dbConfig = await config();
  return new DataSource(dbConfig);
};

export const dataSource = initializeDataSource();

dataSource.then(() => {
	console.log("Done");
}).catch(err => {
  console.log("ERROR", err)
});


