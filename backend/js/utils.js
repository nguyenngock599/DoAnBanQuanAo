export const showToast = (message, isError = false) => {
    const toast = document.getElementById('toast-notification');
    if (!toast) {
        console.warn('Toast notification element not found.');
        return;
    }

    toast.textContent = message;
    toast.className = 'toast-notification show';
    if (isError) {
        toast.classList.add('error');
    }

    setTimeout(() => toast.classList.remove('show'), 3000);
};