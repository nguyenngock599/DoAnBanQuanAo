import { showToast } from './utils.js';

/**
 * --- MODULE XỬ LÝ GIỎ HÀNG ---
 * Module này cung cấp các hàm để quản lý giỏ hàng: thêm sản phẩm, lưu vào localStorage, và cập nhật số lượng hiển thị.
 */

// Lấy giỏ hàng từ localStorage hoặc tạo mới nếu chưa có
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Cập nhật số lượng trên icon giỏ hàng
export function updateCartCount() {
    const cartCountElement = document.querySelector('.cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
    }
}

// Lưu giỏ hàng vào localStorage và cập nhật lại số lượng
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

/**
 * Gắn sự kiện 'click' cho tất cả các nút 'add-to-cart' trên trang.
 * Hàm này có thể được gọi từ bất kỳ đâu sau khi các thẻ sản phẩm được render.
 */
export function initializeAddToCartButtons() {
    const addToCartButtons = document.querySelectorAll('.add-to-cart');

    addToCartButtons.forEach(button => {
        // Gắn sự kiện một lần duy nhất để tránh trùng lặp
        if (button.dataset.initialized) return;

        button.addEventListener('click', () => {
            const productId = button.dataset.id;
            const existingItem = cart.find(item => item.id === productId);

            if (existingItem) {
                existingItem.quantity++;
            } else {
                // SỬA LỖI: Đảm bảo đường dẫn ảnh lưu vào giỏ hàng là đường dẫn tuyệt đối
                let imagePath = button.dataset.image;
                // Nếu đường dẫn là tương đối (chứa '../'), hãy chuyển nó thành tuyệt đối
                if (imagePath.startsWith('../')) {
                    imagePath = `/DoAn1/frontend/${imagePath.replace('../', '')}`;
                }
                cart.push({ id: productId, name: button.dataset.name, price: parseFloat(button.dataset.price), image: imagePath, quantity: 1 });
            }

            // Xác định ngôn ngữ để hiển thị thông báo cho đúng
            const isEnglishPage = window.location.pathname.includes('-en.html');
            const toastMessage = isEnglishPage 
                ? `Added "${button.dataset.name}" to cart!`
                : `Đã thêm "${button.dataset.name}" vào giỏ hàng!`;

            showToast(toastMessage);
            saveCart();
        });
        button.dataset.initialized = 'true';
    });
}