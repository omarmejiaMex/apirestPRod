import { request, Router } from 'express'
import {
    createNewProduct, getEmpleados, getProductbyId, deleteProductById,
    getTAVMempleados, getEpicorData, getTAVMakey, getTAVMakeyXjob, sendEmail, getUbicacionCashier, 
    saveAkeyListCashier, actualizarAkeyCashier, getJobLocal,getLocalakeyXjob,
    actualizarUbiCashier
}
    from '../controllers/empleados.controller'




const router = Router()

router.get('/empleados', getEmpleados);

router.get('/empleados/tavm/:tvcode', getTAVMempleados);

router.get('/empleados/epicor/:licence', getEpicorData);

router.post('/empleados/email', sendEmail);

router.post('/empleados', createNewProduct);

router.get("/empleados/:id", getProductbyId);

//Cashier
router.get("/empleados/cashierubi/:ubi", getUbicacionCashier);

router.delete('/empleados/:id', deleteProductById);

router.post('/empleados/regCashier', saveAkeyListCashier);

router.put('/empleados/updateCashier1/:id', actualizarAkeyCashier);

router.put('/empleados/updateCashierUbi/:id', actualizarUbiCashier);

router.get('/empleados/akey/:akey', getTAVMakey);

router.get('/empleados/job/:job', getTAVMakeyXjob);

router.get('/empleados/jobLocal/:job', getJobLocal);

router.get('/empleados/jobLocalincompleto/:job', getLocalakeyXjob);

export default router