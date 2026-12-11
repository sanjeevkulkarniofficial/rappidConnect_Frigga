const dns = require('node:dns');
const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/quickconnect';

  // Ensure Node.js c-ares SRV DNS lookup works reliably on Windows for mongodb+srv:// URIs
  if (uri.startsWith('mongodb+srv://')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  const options = {};
  if (uri.endsWith('.net/') || uri.endsWith('.net')) {
    options.dbName = 'quickconnect';
  }

  const conn = await mongoose.connect(uri, options);
  console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

module.exports = connectDB;
