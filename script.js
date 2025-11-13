// ننتظر حتى يتم تحميل محتوى الصفحة بالكامل
document.addEventListener('DOMContentLoaded', () => {

    /**
     * =============================================================
     * !! تم التحديث !!
     * هذا هو رابط النشر الجديد الذي أرسلته.
     * =============================================================
     */
    const API_ENDPOINT = "https://script.google.com/macros/s/AKfycbyI37wF1f92IwlMLOTq49Xw97aWQDqXvrusiaAawmLnvG15irikVmBlq_x2PhriA_qxGA/exec"; 

    // جلب عناصر الصفحة
    const codeInput = document.getElementById('code');
    const fpInput = document.getElementById('fingerprint');
    const loginButton = document.getElementById('loginButton');
    const statusEl = document.getElementById('status');

    /**
     * دالة مساعدة لعملية الـ fetch
     * @param {object} payload - البيانات المراد إرسالها إلى الـ API
     */
    async function googleScriptApi(payload) {
        if (API_ENDPOINT.includes("YOUR_WEB_APP_URL_HERE")) {
            throw new Error("الرجاء تحديث متغير API_ENDPOINT في ملف login.html برابط النشر.");
        }

        const response = await fetch(API_ENDPOINT, {
            method: 'POST',
            mode: 'cors', // لا نستخدم 'no-cors' لأننا نتوقع رداً
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`خطأ في الشبكة: ${response.statusText}`);
        }

        return await response.json();
    }

    /**
     * معالجة تسجيل الدخول
     */
    async function handleLogin() {
        const code = codeInput.value.trim();
        const fp = fpInput.value.trim();

        if (!code || !fp) {
            statusEl.innerText = 'يرجى إدخال الرمز والبصمة';
            statusEl.className = 'mt-4 text-center text-sm font-medium h-5 text-yellow-600';
            return;
        }

        // تعطيل الزر وإظهار رسالة الانتظار
        loginButton.disabled = true;
        statusEl.innerText = '... جارٍ التحقق';
        statusEl.className = 'mt-4 text-center text-sm font-medium h-5 text-blue-600';

        try {
            const payload = {
                action: 'checkLogin',
                code: code,
                fingerprint: fp
            };
            
            const result = await googleScriptApi(payload);

            if (result.success && result.data.success) {
                // --- نجاح تسجيل الدخول ---
                const permissions = result.data;
                
                // مسح أي جلسة قديمة
                sessionStorage.clear();
                
                // تخزين الصلاحيات والبصمة في المتصفح (Session Storage)
                sessionStorage.setItem('fingerprint', permissions.fingerprint);
                sessionStorage.setItem('allowPenalty', permissions.allowPenalty);
                sessionStorage.setItem('allowHR', permissions.allowHR);
                sessionStorage.setItem('allowTelegram', permissions.allowTelegram);
                sessionStorage.setItem('allowManageAll', permissions.allowManageAll);
                sessionStorage.setItem('allowDeleteSend', permissions.allowDeleteSend);
                sessionStorage.setItem('allowAdmins', permissions.allowAdmins);

                statusEl.innerText = 'تم التحقق! جارٍ التوجيه...';
                statusEl.className = 'mt-4 text-center text-sm font-medium h-5 text-green-600';
                
                // **الانتقال إلى الواجهة التالية**
                // (سنقوم بإنشاء ملف 'page.html' في الخطوة القادمة)
                window.location.href = "page.html";

            } else {
                // فشل تسجيل الدخول (بيانات خاطئة)
                const errorMsg = result.error || "بيانات الدخول غير صحيحة.";
                statusEl.innerText = errorMsg;
                statusEl.className = 'mt-4 text-center text-sm font-medium h-5 text-red-600';
                loginButton.disabled = false;
            }
        } catch (error) {
            // فشل في الاتصال أو خطأ برمجي
            console.error('Login Error:', error);
            statusEl.innerText = `خطأ: ${error.message}`;
            statusEl.className = 'mt-4 text-center text-sm font-medium h-5 text-red-600';
            loginButton.disabled = false;
        }
    }

    // --- ربط الأحداث ---

    // 1. ربط زر الدخول
    if(loginButton) {
        loginButton.onclick = handleLogin;
    }

    // 2. تفعيل زر Enter لتسجيل الدخول
    [codeInput, fpInput].forEach(input => {
        if(input) {
            input.addEventListener('keypress', function(event) {
                if (event.key === 'Enter') {
                    handleLogin();
                }
            });
        }
    });

});