/**
 * --- TIỆN ÍCH CHUNG (HIỂN THỊ THÔNG BÁO) ---
 * Tách ra để có thể tái sử dụng ở các trang không cần main.js
 */
const showToast = (message, isError = false) => {
    let toast = document.getElementById('toast-notification');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-notification';
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.className = 'toast-notification show';
    if (isError) {
        toast.classList.add('error');
    }

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
};

/**
 * --- XỬ LÝ LOGIC XÁC THỰC ---
 * @param {string} formId ID của form đăng nhập/đăng ký
 */
export function initAuthForPage(formId) {
    const formElement = document.getElementById(formId);
    if (!formElement) return;

    formElement.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(formElement);
        const data = Object.fromEntries(formData.entries());

        // Xác định endpoint dựa trên ID của form
        const isRegister = formId.includes('register');
        const endpoint = isRegister ? '../../backend/php/register.php' : '../../backend/php/login.php';

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            const result = await response.json();
            showToast(result.message, !result.success);

            if (result.success) {
                if (isRegister) {
                    formElement.reset();
                    // Nếu có tab đăng nhập, tự động chuyển qua
                    document.getElementById('login-tab-btn')?.click();
                } else {
                    // Xử lý chuyển hướng sau khi đăng nhập
                    setTimeout(() => {
                        window.location.href = result.redirect || 'index.html';
                    }, 1500);
                }
            }
        } catch (error) {
            console.error(`Lỗi khi xử lý form ${formId}:`, error);
            showToast('Không thể kết nối đến máy chủ. Vui lòng thử lại.', true);
        }
    });
}

/**
 * --- KHỞI TẠO CÁC TAB TRÊN TRANG ACCOUNT ---
 */
export function initAccountTabs() {
    const loginTabBtn = document.getElementById('login-tab-btn');
    const registerTabBtn = document.getElementById('register-tab-btn');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (!loginTabBtn || !registerTabBtn || !loginForm || !registerForm) {
        return;
    }

    loginTabBtn.addEventListener('click', () => {
        loginTabBtn.classList.add('active');
        registerTabBtn.classList.remove('active');
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
    });

    registerTabBtn.addEventListener('click', () => {
        registerTabBtn.classList.add('active');
        loginTabBtn.classList.remove('active');
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
    });
}