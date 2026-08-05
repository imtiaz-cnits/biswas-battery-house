const mongoose = require('mongoose');
const dns = require('node:dns');

dns.setServers(['8.8.8.8', '1.1.1.1']);

const MONGODB_URI = 'mongodb+srv://ia64744_db_user:UpqDoyYDVQO900ku@bbhcluster.eckhqah.mongodb.net/biswas_battery_house?retryWrites=true&w=majority';

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to Atlas');
  
  // Set default brand for existing products
  const prods = await mongoose.connection.collection('products').find({}).toArray();
  for (const p of prods) {
    let brand = 'Great Wall Power';
    if (p.name.includes('HAMKO')) brand = 'HAMKO';
    else if (p.name.includes('VOLVO')) brand = 'VOLVO';
    else if (p.name.includes('LUCAS')) brand = 'LUCAS';
    else if (p.name.includes('EASTERN')) brand = 'EASTERN';
    else if (p.name.includes('RANGS')) brand = 'RANGS';
    else if (p.name.includes('NAVANA')) brand = 'NAVANA';

    await mongoose.connection.collection('products').updateOne(
      { _id: p._id },
      { $set: { brand } }
    );
  }

  console.log('Successfully updated brand fields on products');
  process.exit(0);
}

run();
