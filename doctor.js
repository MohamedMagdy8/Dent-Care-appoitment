import express from 'express';
import authmiddleware from '../middleware/authmiddleware.js';
import { 
  addDoctor, 
  getDoctors, 
  getDoctor, 
  editDoctor, 
  deleteDoctor 
} from '../controllers/doctorcontroller.js'; // تأكد من اسم الملف

const router = express.Router();

// إضافة طبيب جديد
router.post('/add', authmiddleware, addDoctor);

// جلب جميع الأطباء (عام - بدون مصادقة)
router.get('/public', getDoctors);

// جلب جميع الأطباء (مع مصادقة)
router.get('/', authmiddleware, getDoctors);

// جلب طبيب واحد بواسطة ID
router.get('/:id', authmiddleware, getDoctor);

// تعديل بيانات طبيب
router.put('/:id', authmiddleware, editDoctor);

// حذف طبيب
router.delete('/:id', authmiddleware, deleteDoctor);

export default router;
