const mongoose = require('mongoose');
const dns = require('dns').promises;

async function getMongoUri() {
  const baseUri = 'mongodb+srv://ia64744_db_user:UpqDoyYDVQO900ku@bbhcluster.eckhqah.mongodb.net/biswas_battery_house?retryWrites=true&w=majority';
  
  try {
    const resolver = new dns.Resolver();
    resolver.setServers(['8.8.8.8', '1.1.1.1']);
    const hostname = baseUri.split('@')[1].split('/')[0];
    const srvRecords = await resolver.resolveSrv(`_mongodb._tcp.${hostname}`);
    
    if (srvRecords && srvRecords.length > 0) {
      const credentials = baseUri.split('mongodb+srv://')[1].split('@')[0];
      const dbAndParams = baseUri.split('@')[1].split('/').slice(1).join('/');
      const hosts = srvRecords.map(r => `${r.name}:${r.port}`).join(',');
      
      const resolvedUri = `mongodb://${credentials}@${hosts}/${dbAndParams}`;
      console.log('Resolved URI:', resolvedUri);
      return resolvedUri;
    }
  } catch (e) {
    console.warn('SRV Resolution failed:', e.message);
  }
  return baseUri;
}

async function test() {
  const uri = await getMongoUri();
  console.log('Connecting via Resolved URI...');
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    console.log('SUCCESSFULLY CONNECTED TO MONGODB ATLAS CLOUD!');
    process.exit(0);
  } catch (err) {
    console.error('FAILED:', err);
    process.exit(1);
  }
}

test();
