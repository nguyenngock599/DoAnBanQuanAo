import { initializeAddToCartButtons, updateCartCount } from './cart-handler.js';

document.addEventListener('DOMContentLoaded', () => {
    const resultsTitle = document.getElementById('search-results-title');
    const resultsGrid = document.getElementById('search-results-grid');
    const noResultsMessage = document.getElementById('no-results-message');

    // Cập nhật số lượng giỏ hàng trên header ngay khi trang tải
    updateCartCount();

    const performSearch = async () => {
        // Lấy query từ URL
        const params = new URLSearchParams(window.location.search);
        const query = params.get('q');

        // Xác định ngôn ngữ để chuyển hướng chi tiết sản phẩm cho đúng
        const isEnglishPage = window.location.pathname.includes('-en.html');
        const detailPage = isEnglishPage ? 'product-detail-en.html' : 'product-detail.html';
        const addToCartText = isEnglishPage ? 'Add to Cart' : 'Thêm vào giỏ';

        if (!query) {
            resultsTitle.textContent = isEnglishPage ? 'Please enter a search term.' : 'Vui lòng nhập từ khóa tìm kiếm.';
            resultsGrid.style.display = 'none';
            noResultsMessage.style.display = 'block';
            return;
        }

        // Cập nhật tiêu đề trang và H1
        const titleText = isEnglishPage ? `Search results for: "${query}"` : `Kết quả tìm kiếm cho: "${query}"`;
        document.title = titleText + ' - TN Store';
        resultsTitle.textContent = titleText;

        try {
            // SỬA LỖI: Sử dụng đường dẫn tuyệt đối từ thư mục gốc của trang web.
            // Đường dẫn này sẽ được ghép với http://localhost để thành URL đầy đủ.
            const response = await fetch('/DoAn1/backend/Data/products.json');
            if (!response.ok) throw new Error('Network response was not ok.');
            
            const allProducts = await response.json();

            // Lọc sản phẩm: không phân biệt hoa thường
            const lowerCaseQuery = query.toLowerCase();
            const filteredProducts = allProducts.filter(product => 
                product.name.toLowerCase().includes(lowerCaseQuery)
            );

            if (filteredProducts.length === 0) {
                resultsGrid.style.display = 'none';
                noResultsMessage.style.display = 'block';
            } else {
                resultsGrid.innerHTML = filteredProducts.map(product => `
                    <div class="product-card animate-on-scroll">
                        <a href="${detailPage}?id=${product.id}" class="product-link">
                            <div class="product-image">
                                <!-- SỬA LỖI: Đường dẫn ảnh cũng phải là tuyệt đối -->
                                <img class="img-front" src="/DoAn1/frontend/img/${product.image}" alt="${product.name} - Front" loading="lazy">
                                <img class="img-back" src="/DoAn1/frontend/img/${product.image_back || product.image}" alt="${product.name} - Back" loading="lazy">
                            </div>
                        </a>
                        <div class="product-info">
                            <h3>${product.name}</h3>
                            <p class="price">${new Intl.NumberFormat('vi-VN').format(product.price)}đ</p>
                            <button class="add-to-cart" 
                                    data-id="${product.id}"
                                    data-name="${product.name}" 
                                    data-price="${product.price}" 
                                    data-image="/DoAn1/frontend/img/${product.image}">
                                ${addToCartText}
                            </button>
                        </div>
                    </div>
                `).join('');
                resultsGrid.style.display = 'grid';
                noResultsMessage.style.display = 'none';

                // QUAN TRỌNG: Sau khi render xong, gọi hàm để gắn sự kiện cho các nút "Thêm vào giỏ"
                initializeAddToCartButtons();

                // Kích hoạt lại hiệu ứng animation cho các card mới được thêm vào
                initProductCardAnimation();
            }
        } catch (error) {
            console.error("Lỗi khi tìm kiếm sản phẩm:", error);
            resultsTitle.textContent = isEnglishPage ? 'Error loading search results.' : 'Lỗi tải kết quả tìm kiếm.';
        }
    };

    // Hàm này được copy từ main.js để có thể tái sử dụng ở đây
    // mà không cần import toàn bộ main.js
    const initProductCardAnimation = () => {
        const productCards = resultsGrid.querySelectorAll('.product-card');
        if (productCards.length === 0) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    // Thêm delay để có hiệu ứng lượn sóng đẹp mắt
                    const index = Array.from(productCards).indexOf(entry.target);
                    entry.target.style.transitionDelay = `${index * 100}ms`;
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        productCards.forEach(card => observer.observe(card));
    };

    performSearch();
});