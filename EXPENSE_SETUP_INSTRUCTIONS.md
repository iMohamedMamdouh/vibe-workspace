# إعداد نظام إدارة المصروفات - Vibe Workspace

## ✅ تم إنجاز النظام بنجاح!

تم إضافة نظام إدارة المصروفات الكامل إلى **Vibe Workspace Management System** مع جميع الميزات المطلوبة.

## 🚀 خطوات التشغيل

### 1. إعداد قاعدة البيانات

قبل تشغيل النظام، تحتاج لإنشاء جداول المصروفات في قاعدة البيانات:

#### الطريقة الأولى: استخدام MySQL Workbench أو phpMyAdmin
```sql
-- تشغيل هذا الـ SQL في قاعدة البيانات
CREATE TABLE IF NOT EXISTS `ExpenseCategories` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `Name` varchar(100) NOT NULL,
    `CreatedDate` datetime(6) NOT NULL,
    PRIMARY KEY (`Id`),
    UNIQUE KEY `IX_ExpenseCategories_Name` (`Name`)
) CHARACTER SET utf8mb4;

CREATE TABLE IF NOT EXISTS `Expenses` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `CategoryId` int NOT NULL,
    `Description` varchar(200) NOT NULL,
    `Amount` decimal(10,2) NOT NULL,
    `Date` datetime(6) NOT NULL,
    `Notes` varchar(500) NULL,
    `CreatedBy` int NOT NULL,
    `CreatedDate` datetime(6) NOT NULL,
    PRIMARY KEY (`Id`),
    KEY `IX_Expenses_CategoryId` (`CategoryId`),
    CONSTRAINT `FK_Expenses_ExpenseCategories_CategoryId` FOREIGN KEY (`CategoryId`) REFERENCES `ExpenseCategories` (`Id`) ON DELETE RESTRICT
) CHARACTER SET utf8mb4;

-- إضافة الفئات الافتراضية
INSERT IGNORE INTO `ExpenseCategories` (`Name`, `CreatedDate`) VALUES
('Rent', NOW()),
('Electricity Bill', NOW()),
('Internet Bill', NOW()),
('Supplies', NOW()),
('Maintenance', NOW()),
('Others', NOW());
```

#### الطريقة الثانية: استخدام ملف SQL
1. افتح ملف `create_expense_tables.sql` في المشروع
2. انسخ المحتوى
3. شغله في MySQL Workbench أو phpMyAdmin

### 2. تشغيل النظام

#### Backend (ASP.NET Core)
```bash
cd backend/VibeWorkspace.API
dotnet run
```

#### Frontend (React)
```bash
cd frontend
npm start
```

### 3. الوصول للنظام

1. **تسجيل الدخول**: استخدم حساب Admin للوصول لصفحة المصروفات
   - Username: `admin`
   - Password: `admin123`

2. **صفحة المصروفات**: ستجد "Expenses" في الـ sidebar (Admin فقط)

## 🎯 الميزات المتاحة

### ✅ إدارة المصروفات
- **إضافة مصروفات جديدة** مع الفئة والتاريخ والمبلغ
- **تعديل المصروفات** الموجودة
- **حذف المصروفات** مع تأكيد
- **البحث والفلترة** حسب التاريخ والفئة والوصف

### ✅ إدارة الفئات
- **إضافة فئات جديدة** (مثل: Rent, Electricity, Internet, etc.)
- **تعديل أسماء الفئات**
- **حذف الفئات** (مع التحقق من عدم وجود مصروفات)

### ✅ تحليلات Dashboard
- **مصروفات اليوم** - إجمالي المصروفات اليومية
- **صافي الربح** - الربح بعد خصم المصروفات
- **مؤشرات بصرية** - ألوان مختلفة للربح/الخسارة

### ✅ الأمان
- **Admin Only** - جميع عمليات المصروفات محمية للـ Admin فقط
- **Staff Hidden** - صفحة المصروفات مخفية عن الـ Staff
- **JWT Protection** - جميع الـ API endpoints محمية

## 📊 الفئات الافتراضية

النظام يأتي مع فئات مصروفات جاهزة:
- **Rent** - الإيجار
- **Electricity Bill** - فاتورة الكهرباء
- **Internet Bill** - فاتورة الإنترنت
- **Supplies** - المستلزمات
- **Maintenance** - الصيانة
- **Others** - أخرى

## 🔧 استكشاف الأخطاء

### إذا ظهر خطأ "Table doesn't exist"
1. تأكد من تشغيل MySQL
2. شغل الـ SQL commands أعلاه
3. أعد تشغيل الـ backend

### إذا لم تظهر صفحة المصروفات
1. تأكد من تسجيل الدخول كـ Admin
2. تأكد من تشغيل الـ backend
3. تحقق من console للأخطاء

## 🎉 النظام جاهز للاستخدام!

بعد إعداد قاعدة البيانات، يمكنك:
1. إضافة مصروفات يومية
2. تتبع المصروفات حسب الفئة
3. مراقبة صافي الربح في Dashboard
4. إدارة فئات المصروفات حسب الحاجة

**النظام متكامل ومجهز للاستخدام الفوري!** 🚀
