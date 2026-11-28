import mongoose from 'mongoose';

async function seedMultiRequests() {
  await mongoose.connect('mongodb://127.0.0.1:27017/talaqi');
  const collection = mongoose.connection.db.collection('userdetails');

  // Let's pick 5 existing students and add 2-3 new submissions for each with variations
  const sampleStudents = await collection.find({ deleteState: { $ne: true } }).limit(6).toArray();

  const additionalSubmissions = [];
  const now = new Date();

  // Student 1: Same phone, slight name variation, new course request
  const s1 = sampleStudents[0];
  additionalSubmissions.push({
    fullName: 'م. أنس الحمصي',
    phone: `+963${s1.phone.substring(1)}`, // +96393112345
    email: s1.email,
    births: s1.births,
    District: s1.District,
    city: s1.city,
    nationality: 'سوري',
    interests: 'تصميم تجربة المستخدم وتطبيقات الهواتف الذكية Figma',
    educationLevel: 'Bachelors',
    specialization: 'هندسة معلوماتية',
    classes: 'دورة مسائية',
    requiredCourses: ['تصميم تجربة المستخدم وتطبيقات الهواتف الذكية Figma'],
    work: 'مطور ويب مبتدئ',
    deleteState: false,
    createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
    create_at: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000)
  });
  additionalSubmissions.push({
    fullName: 'محمد الحمصي',
    phone: s1.phone, // 093112345
    email: s1.email,
    births: s1.births,
    District: 'سرمدا', // user changed location
    city: 'سرمدا',
    nationality: 'سوري',
    interests: 'الذكاء الاصطناعي وهندسة الأوامر للأعمال البرمجية',
    educationLevel: 'Bachelors',
    specialization: 'هندسة معلوماتية',
    classes: 'أونلاين',
    requiredCourses: ['الذكاء الاصطناعي وهندسة الأوامر للأعمال البرمجية'],
    work: 'مطور ويب مبتدئ',
    deleteState: false,
    createdAt: new Date(now.getTime() - 12 * 60 * 60 * 1000),
    create_at: new Date(now.getTime() - 12 * 60 * 60 * 1000)
  });

  // Student 2: Second candidate with multiple requests
  const s2 = sampleStudents[1];
  additionalSubmissions.push({
    fullName: 'أحمد الحلبي',
    phone: `00963${s2.phone.substring(1)}`, // 00963...
    email: s2.email,
    births: s2.births,
    District: s2.District,
    city: s2.city,
    nationality: 'سوري',
    interests: 'تحليل البيانات وإكسل المتقدم للشركات Power BI',
    educationLevel: s2.educationLevel,
    specialization: s2.specialization,
    classes: 'حضوري',
    requiredCourses: ['تحليل البيانات وإكسل المتقدم للشركات Power BI'],
    work: 'محاسب',
    deleteState: false,
    createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000),
    create_at: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000)
  });

  // Student 3: Third candidate
  const s3 = sampleStudents[2];
  additionalSubmissions.push({
    fullName: 'سارة النجار',
    phone: s3.phone,
    email: s3.email,
    births: s3.births,
    District: s3.District,
    city: s3.city,
    nationality: 'سوري',
    interests: 'إدارة المنتجات الرقمية والتسويق الرقمي المتقدم',
    educationLevel: s3.educationLevel,
    specialization: s3.specialization,
    classes: 'حضوري أو أونلاين',
    requiredCourses: ['إدارة المنتجات الرقمية والتسويق الرقمي المتقدم'],
    work: 'مصممة جرافيك',
    deleteState: false,
    createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
    create_at: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000)
  });

  // Student 4
  const s4 = sampleStudents[3];
  additionalSubmissions.push({
    fullName: 'عمر قدور',
    phone: `963${s4.phone.substring(1)}`,
    email: s4.email,
    births: s4.births,
    District: s4.District,
    city: s4.city,
    nationality: 'سوري',
    interests: 'أمن المعلومات وحماية التطبيقات السحابية',
    educationLevel: s4.educationLevel,
    specialization: s4.specialization,
    classes: 'أونلاين',
    requiredCourses: ['أمن المعلومات وحماية التطبيقات السحابية'],
    work: 'طالب تقني',
    deleteState: false,
    createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
    create_at: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000)
  });

  const res = await collection.insertMany(additionalSubmissions);
  console.log(`Inserted ${res.insertedCount} multi-submission requests to demonstrate phone linkage!`);
  await mongoose.disconnect();
}

seedMultiRequests().catch(console.error);
