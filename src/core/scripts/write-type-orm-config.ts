
import { writeFileSync } from 'fs';
import { configService } from 'src/config/config.service';
(async () => {
  writeFileSync(
    'ormconfig.json',
    JSON.stringify(await configService.getTypeOrmConfig(), null, 2),
  );
})().catch((error) => {
  console.error('Failed to write ormconfig.json:', error);
  process.exit(1);
});
