import 'dotenv/config';
import { buildContainer } from './infrastructure/container';
import { createApp } from './infrastructure/app';

async function main() {
  const { tokenService, controllers } = buildContainer();
  const app = createApp(tokenService, controllers);
  const port = Number(process.env.PORT ?? 3000);

app.get("/", (req, res) => {
  res.json({
    status: "online",
    message: "NFP API funcionando 🚀"
  });
});

  app.listen(port, () => {
    console.log(`🚀 NFP API running on http://localhost:${port}`);
    console.log(`   ENV: ${process.env.NODE_ENV ?? 'development'}`);
  });
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
