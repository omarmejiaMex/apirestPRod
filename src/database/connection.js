//import sql from 'mssql';
const sql = require("mssql");

const dbLocal = {
    user: 'appDev',
    password: 'JEINC2024',
    server: '10.2.48.7',
    database: 'LabelsProd',
    options: {
        encrypt: true,
        trustServerCertificate: true,
    },
}

const dbTAVM = {
    user: 'tavm_read',
    password: 'seedata+1',
    server: 'server06',
    database: 'TAVM2016',
    options: {
        encrypt: true,
        trustServerCertificate: true,
    },
}

const dbEpicor = {
    user: 'epicorread',
    password: 'epicorread',
    server: 'Epicorsql2',
    database: 'Kinetic',
    options: {
        encrypt: true,
        trustServerCertificate: true,
    },
}


async function getConnection(db) {
    try {
        const pool = await new sql.ConnectionPool(db).connect();
        console.log(`Conectado a ${db.database}`);
        return pool;
    } catch (err) {
        console.error("Error de conexión:", err);
        throw err;
    }
}

//export {sql};

module.exports = { getConnection, dbLocal, dbTAVM, dbEpicor };