document.addEventListener('DOMContentLoaded', () => {
    /**
     * --- HIỆU ỨNG HOẠT ẢNH CHO LƯỚI SẢN PHẨM ---
     * Sử dụng IntersectionObserver để phát hiện khi lưới sản phẩm hiển thị
     * và thêm hiệu ứng xuất hiện tuần tự cho từng sản phẩm.
     */
    const initProductCardAnimation = () => {
        const productGrids = document.querySelectorAll('.product-grid-static');

        if (productGrids.length === 0) return;

        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const cards = entry.target.querySelectorAll('.product-card');
                    cards.forEach((card, index) => {
                        // Áp dụng độ trễ khác nhau cho mỗi thẻ để tạo hiệu ứng lượn sóng
                        card.style.transitionDelay = `${index * 100}ms`;
                        card.classList.add('visible');
                    });
                    // Ngừng theo dõi sau khi đã kích hoạt hiệu ứng
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 }); // Kích hoạt khi 10% của lưới hiển thị

        productGrids.forEach(grid => observer.observe(grid));
    };

    initProductCardAnimation();
});