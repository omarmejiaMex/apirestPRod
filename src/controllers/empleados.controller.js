//import { DateTime, query } from "mssql";
//import { getConnection, sql, queries } from "../database/connection";
const express = require("express");
const { getConnection, dbLocal, dbTAVM, dbEpicor } = require("../database/connection");
const sql = require("mssql");
const nodemailer = require("nodemailer");



//#region Email
//Enviar email
const transporter = nodemailer.createTransport({
    host: "10.0.0.39", // Cambia por tu servidor SMTP
    port: 25, // Generalmente 25, 587 o 2525
    secure: false // false para STARTTLS, true para SSL/TLS
});

export const sendEmail = async (req, res) => {
    const { to, subject, text } = req.body;

    try {
        await transporter.sendMail({
            from: "relay@julianelectric.com",
            to,
            subject,
            text
        });
        res.status(200).json({ message: "Correo enviado correctamente" });
    } catch (error) {
        res.status(500).json({ message: "Error al enviar el correo", error });
    }
};
//#endregion

export const createNewCashier = async (req, res) => {
    const { Name, Description, Qty = 0 } = req.body;

    if (Description == null || Name == null) {
        return res.status(400).json({ msg: "Bad Request. Please fill all fields" });
    }

    const pool = await getConnection(dbLocal);
    try {
        const currentDate = new Date(); // Obtiene la fecha y hora actual


        const result = await pool
            .request()
            .input("Name", sql.VarChar, Name)
            .input("Description", sql.Text, Description)
            .input("Qty", sql.Int, Qty)
            .input("DateRecord", sql.DateTime, currentDate) // Agregamos la fecha actual
            .query(
                "insert into tbl_CashierRecords (Name,Description,Qty,DateRecord) values (@Name, @Description, @Qty ,@DateRecord); SELECT SCOPE_IDENTITY() as id"
            );

        res.json({
            Name,
            Description,
            Qty,
            id: result.recordset[0].id,
        });
    } catch (error) {
        res.status(500);
        res.send(error.message);
    }
};

export const getEmpleados = async (req, res) => {
    try {
        const pool = await getConnection(dbLocal);
        const result = await pool.request().query('select TOP (1000) * from tbl_Product_Test');

        res.json(result.recordset);
    } catch (error) {
        res.status(500);
        res.send(error, message);
    }

}

export const getUbicacionCashier = async (req, res) => {
    try {
        const pool = await getConnection(dbLocal);
        const result = await pool.request()
            .input("id", req.params.ubi)
            .query('SELECT *  FROM [LabelsProd].[dbo].[tbl_CashierUbicacion] where DESCRIPCION = @id AND OCUPADO = 0');

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500);
        res.send(error, message);
    }
}


export const getEpicorData = async (req, res) => {
    try {
        const pool = await getConnection(dbEpicor);
        const result = await pool.request()
            .input("id", req.params.licence)
            .query('select * from UD32 WHERE Key2 = @id');

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500);
        res.send(error, message);
    }
}

export const getTAVMempleados = async (req, res) => {
    let pool;
    try {
        // Validación del parámetro akey
        const tvcode = req.params.tvcode;
        if (!tvcode) {
            return res.status(400).json({ error: "El parámetro 'tvcode' debe ser un número válido." });
        }

        pool = await getConnection(dbTAVM);
        const result = await pool.request()
            .input("tvcode", req.params.tvcode)  // Definir tipo de dato
            .query('SELECT * FROM tblEmployees WHERE TID = @tvcode');

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: "No se encontraron asignaciones con el AKey proporcionado." });
        }

        res.json(result.recordset[0]);  // Retornar el primer resultado encontrado
    } catch (error) {
        console.error("Error en getTAVMakey:", error.message);
        res.status(500).json({ error: "Error interno del servidor", details: error.message });
    } finally {
        if (pool) await pool.close();  // Cerrar la conexión solo si existe
    }
}

export const getTAVMakey = async (req, res) => {
    let pool;
    try {
        // Validación del parámetro akey
        const akey = req.params.akey;
        if (isNaN(akey)) {
            return res.status(400).json({ error: "El parámetro 'akey' debe ser un número válido." });
        }

        pool = await getConnection(dbTAVM);
        const result = await pool.request()
            .input("akey", sql.Int, akey)  // Definir tipo de dato
            .query('SELECT * FROM tblAssignments WHERE AKey = @akey');

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: "No se encontraron asignaciones con el AKey proporcionado." });
        }

        res.json(result.recordset[0]);  // Retornar el primer resultado encontrado
    } catch (error) {
        console.error("Error en getTAVMakey:", error.message);
        res.status(500).json({ error: "Error interno del servidor", details: error.message });
    } finally {
        if (pool) await pool.close();  // Cerrar la conexión solo si existe
    }
};

//akeys x job TAVM
export const getTAVMakeyXjob = async (req, res) => {
    let pool;
    try {
        // Validación del parámetro akey
        const job = req.params.job;
        if (isNaN(job)) {
            return res.status(400).json({ error: "El parámetro 'akey' debe ser un número válido." });
        }

        pool = await getConnection(dbTAVM);
        const result = await pool.request()
            .input("job", sql.Int, job)  // Definir tipo de dato
            .query('SELECT * FROM tblAssignments WHERE JobNum = @job');

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: "No se encontraron asignaciones con el AKey proporcionado." });
        }

        res.json(result.recordset);  // Retornar la lista resultado encontrado
    } catch (error) {
        console.error("Error en getTAVMakey:", error.message);
        res.status(500).json({ error: "Error interno del servidor", details: error.message });
    } finally {
        if (pool) await pool.close();  // Cerrar la conexión solo si existe
    }
};


export const createNewProduct = async (req, res) => {
    const { Name, Description, Qty = 0 } = req.body;

    if (Description == null || Name == null) {
        return res.status(400).json({ msg: "Bad Request. Please fill all fields" });
    }

    const pool = await getConnection(dbLocal);
    try {
        const currentDate = new Date(); // Obtiene la fecha y hora actual


        const result = await pool
            .request()
            .input("Name", sql.VarChar, Name)
            .input("Description", sql.Text, Description)
            .input("Qty", sql.Int, Qty)
            .input("DateRecord", sql.DateTime, currentDate) // Agregamos la fecha actual
            .query(
                "insert into tbl_Product_Test (Name,Description,Qty,DateRecord) values (@Name, @Description, @Qty ,@DateRecord); SELECT SCOPE_IDENTITY() as id"
            );

        res.json({
            Name,
            Description,
            Qty,
            id: result.recordset[0].id,
        });
    } catch (error) {
        res.status(500);
        res.send(error.message);
    }
};


export const getProductbyId = async (req, res) => {
    try {
        const pool = await getConnection(dbLocal);

        const result = await pool
            .request()
            .input("id", req.params.id)
            .query("SELECT * FROM tbl_Product_Test WHERE id = @id");

        return res.json(result.recordset[0]);
    } catch (error) {
        res.status(500);
        res.send(error.message);
    } finally {
        if (pool) await pool.close(); // Cerrar conexión solo si existe
    }
}

export const deleteProductById = async (req, res) => {
    try {
        const pool = await getConnection(dbLocal);

        const result = await pool
            .request()
            .input("id", req.params.id)
            .query("DELETE FROM tbl_Product_Test WHERE id = @id");

        if (result.rowsAffected[0] === 0) return res.sendStatus(404);

        return res.sendStatus(204);
    } catch (error) {
        res.status(500);
        res.send(error.message);
    }
};



//creando api para guardar los listados
export const saveAkeyListCashier = async (req, res) => {
    const { EmpName, Job, Akey, matrixPart, akeyScanned, ubicacion, registrado, EmpAkey, jobEnded } = req.body;

    const pool = await getConnection(dbLocal);
    try {
        const currentDate = new Date(); // Obtiene la fecha y hora actual
        const result = await pool
            .request()
            .input("EMPLEADO_JOB", sql.VarChar, EmpName)
            .input("JOB", sql.VarChar, Job)//necesario
            .input("AKEY", sql.VarChar, Akey)//necesario
            .input("MATRIX_PART", sql.VarChar, matrixPart)
            .input("AKEY_ESCANEADO", sql.Bit, akeyScanned)
            .input("UBICACION", sql.VarChar, ubicacion)
            .input("REGISTRADO", sql.Bit, registrado)
            .input("DATE_JOB", sql.DateTime, currentDate)//necesario

            //.input("DATE_AKEY", sql.DateTime, currentDate)//analizar si entra o no
            .input("EMPLEADO_AKEY", sql.VarChar, EmpAkey)//analizar si entra o no
            .input("JOB_TERMINADO", sql.Bit, jobEnded)//analizar si entra o no
            //.input("DATE_JOBEND", sql.DateTime, currentDate)//analizar si entra o no
            .query(
                "INSERT INTO tbl_CashierRecords (EMPLEADO_JOB, JOB, AKEY, MATRIX_PART, AKEY_ESCANEADO, UBICACION, REGISTRADO, DATE_JOB, EMPLEADO_AKEY, JOB_TERMINADO) " +
                "VALUES (@EMPLEADO_JOB, @JOB, @AKEY, @MATRIX_PART, @AKEY_ESCANEADO, @UBICACION, @REGISTRADO, @DATE_JOB,  @EMPLEADO_AKEY, @JOB_TERMINADO); " +
                "SELECT SCOPE_IDENTITY() AS id"
            );

        res.json({
            EmpName,
            Job,
            id: result.recordset[0].id,
        });
    } catch (error) {
        res.status(500);
        res.send(error.message);
    }
};
//actualizar akey local Cashier
export const actualizarAkeyCashier = async (req, res) => {
    const { EmpAkey } = req.body; // Los datos que se quieren actualizar
    const Akey = req.params.id;

    const pool = await getConnection(dbLocal);

    try {
        const currentDate = new Date(); // Obtiene la fecha y hora actual

        // Consulta para actualizar solo si el Akey está registrado
        const result = await pool
            .request()
            .input("AKEY", sql.VarChar, Akey) // Clave primaria o identificador
            .input("EMPLEADO_AKEY", sql.VarChar, EmpAkey)
            .input("AKEY_ESCANEADO", sql.Bit, true)
            .input("DATE_AKEY", sql.DateTime, currentDate)
            .query(
                "UPDATE tbl_CashierRecords SET EMPLEADO_AKEY = @EMPLEADO_AKEY, REGISTRADO = @AKEY_ESCANEADO, DATE_AKEY = @DATE_AKEY " +
                "WHERE AKEY = @AKEY " // Condición: solo si AKEY está registrado
            );

        if (result.rowsAffected[0] > 0) {
            res.json({
                message: "Registro actualizado exitosamente",
                Akey,
            });
        } else {
            res.status(404).json({
                message: "El AKEY no está registrado o no se encontró.",
            });
        }
    } catch (error) {
        res.status(500).send(error.message);
    }
};

//Validacion si existe ese job almacenado localmente
export const getJobLocal = async (req, res) => {
    let pool; // Inicializa la variable fuera del try
    try {
        pool = await getConnection(dbLocal);

        const result = await pool
            .request()
            .input("job", req.params.job)
            .query("SELECT TOP (1) * FROM tbl_CashierRecords WHERE JOB = @job");
        console.log("Consultando Job:", req.params.job);

        if (!result.recordset[0]) {
            return res.status(404).json({ message: "Job no registrado Localmente", JOB: null });

        }
        return res.json(result.recordset[0]);
    } catch (error) {
        res.status(500);
        res.send(error.message);
    } finally {
        if (pool) {

            await pool.close(); // Cierra la conexión solo si `pool` está definido
        }
    }
};

//selecciona los akeys x job incompletos
export const getLocalakeyXjob = async (req, res) => {
    let pool;
    try {
        // Validación del parámetro akey
        const job = req.params.job;
        if (isNaN(job)) {
            return res.status(400).json({ error: "El parámetro 'job' debe ser un número válido." });
        }

        pool = await getConnection(dbLocal);
        const result = await pool.request()
            .input("job", sql.Int, job)  // Definir tipo de dato
            .query('SELECT * FROM tbl_CashierRecords WHERE JOB = @job and JOB_TERMINADO=0');

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: "No se encontraron asignaciones con el AKey proporcionado." });
        }

        res.json(result.recordset);  // Retornar la lista resultado encontrado
    } catch (error) {
        console.error("Error en getLocalakeyXjob:", error.message);
        res.status(500).json({ error: "Error interno del servidor", details: error.message });
    } finally {
        if (pool) await pool.close();  // Cerrar la conexión solo si existe
    }
};

//actualizar ubicacion local Cashier
export const actualizarUbiCashier = async (req, res) => {
    const UBICACION = req.params.id;

    const pool = await getConnection(dbLocal);
    console.log(UBICACION);
    try {
        const currentDate = new Date(); // Obtiene la fecha y hora actual

        // Consulta para actualizar solo si el Akey está registrado
        const result = await pool
            .request()
            .input("UBICACION", sql.VarChar, UBICACION)
            .input("CAMBIABIT", sql.Bit, true)
            .query(
                "UPDATE tbl_CashierUbicacion SET OCUPADO = @CAMBIABIT WHERE DESCRIPCION = @UBICACION "
               
            );

        if (result.rowsAffected[0] > 0) {
            res.json({
                message: "Ubicacion actualizado exitosamente",
                UBICACION,
            });
        } else {
            res.status(404).json({
                message: "Ubicacion no está registrado o no se encontró.",
            });
        }
    } catch (error) {
        res.status(500).send(error.message);
    }
};