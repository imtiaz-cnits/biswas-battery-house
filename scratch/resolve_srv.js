const dns = require('dns').promises;

dns.setServers(['8.8.8.8', '1.1.1.1']);

async function resolveAtlas() {
  try {
    const srv = await dns.resolveSrv('_mongodb._tcp.bbhcluster.eckhqah.mongodb.net');
    console.log('SRV Records:', srv);
  } catch (err) {
    console.error('SRV Error:', err);
  }
}

resolveAtlas();
