import { showToast } from './utils.js';
import { initializeAddToCartButtons, updateCartCount } from './cart-handler.js';

document.addEventListener('DOMContentLoaded', function() {

    /**
     * --- MODULE 1: XỬ LÝ HEADER KHI CUỘN TRANG ---
     */
    const initStickyHeader = () => {
        const header = document.querySelector('.header'); // Selector này đã đúng với HTML
        if (!header) return;

        let lastScrollY = window.scrollY;
        window.addEventListener('scroll', () => {
            const currentScrollY = window.scrollY;

            // Thêm hiệu ứng nền và bóng đổ khi cuộn xuống
            if (currentScrollY > 50) {
                header.classList.add('sticky'); // Sử dụng class 'sticky' từ file CSS của bạn
            } else {
                header.classList.remove('sticky');
            }

            // Ẩn header khi cuộn xuống và hiện ra khi cuộn lên
            if (currentScrollY > lastScrollY && currentScrollY > header.offsetHeight) {
                header.classList.add('header--hidden');
            } else {
                header.classList.remove('header--hidden');
            }

            lastScrollY = currentScrollY;
        });
    };

    /**
     * --- MODULE 2: KHỞI TẠO SLIDER SẢN PHẨM ---
     */
    const initProductSliders = () => {
        const sliderContainers = document.querySelectorAll('.product-slider-container');

        sliderContainers.forEach(container => {
            const productGrid = container.querySelector('.product-grid');
            const prevBtn = container.querySelector('.prev-btn');
            const nextBtn = container.querySelector('.next-btn');

            const cards = Array.from(productGrid.children);
            if (!productGrid || !prevBtn || !nextBtn || cards.length === 0) return;

            const cardCountToClone = Math.min(cards.length, 5); // Nhân bản 5 sản phẩm hoặc ít hơn nếu không đủ

            // 1. Nhân bản các sản phẩm ở cuối và thêm vào đầu
            for (let i = 0; i < cardCountToClone; i++) {
                const clone = cards[cards.length - 1 - i].cloneNode(true);
                productGrid.prepend(clone);
            }

            // 2. Nhân bản các sản phẩm ở đầu và thêm vào cuối
            for (let i = 0; i < cardCountToClone; i++) {
                const clone = cards[i].cloneNode(true);
                productGrid.append(clone);
            }

            // Tính toán khoảng cách cuộn một cách linh hoạt
            const productCard = productGrid.querySelector('.product-card');
            if (!productCard) return;
            const style = window.getComputedStyle(productGrid);
            const gap = parseFloat(style.gap) || 30; // Lấy gap từ CSS, mặc định là 30px
            const cardWidth = productCard.offsetWidth;
            const scrollAmount = cardWidth + gap;

            // 3. Thiết lập vị trí cuộn ban đầu để hiển thị các sản phẩm thật
            productGrid.scrollLeft = cardCountToClone * scrollAmount;

            let autoScrollTimer;
            let isScrolling = false;

            // Hàm cuộn mượt tùy chỉnh
            const smoothScrollBy = (element, distance, duration) => {
                if (isScrolling) return;
                isScrolling = true;

                const start = element.scrollLeft;
                const startTime = performance.now();

                const easeInOutQuad = (t, b, c, d) => {
                    t /= d / 2;
                    if (t < 1) return c / 2 * t * t + b;
                    t--;
                    return -c / 2 * (t * (t - 2) - 1) + b;
                };

                const scroll = () => {
                    const now = performance.now();
                    const time = Math.min(1, ((now - startTime) / duration));
                    const timeFunction = easeInOutQuad(time * duration, 0, 1, duration);
                    
                    element.scrollLeft = Math.ceil((timeFunction * distance) + start);

                    if (time < 1) {
                        requestAnimationFrame(scroll);
                    } else {
                        isScrolling = false;
                        // Đã chuyển checkInfiniteLoop vào event click, không cần ở đây nữa
                    }
                };

                requestAnimationFrame(scroll);
            };

            const checkInfiniteLoop = () => {
                // Hàm này sẽ được gọi khi người dùng tự cuộn bằng tay
                const scrollEndPosition = productGrid.scrollWidth - productGrid.clientWidth;
                if (Math.abs(productGrid.scrollLeft - scrollEndPosition) < 1) {
                    // Nếu đang ở cuối, nhảy về đầu (vị trí của card thật đầu tiên)
                    productGrid.scrollLeft = cardCountToClone * scrollAmount;
                } else if (productGrid.scrollLeft === 0) {
                    // Nếu đang ở đầu, nhảy về cuối (vị trí của card thật cuối cùng)
                    productGrid.scrollLeft = (cards.length + cardCountToClone - 1) * scrollAmount;
                }
            };

            nextBtn.addEventListener('click', () => {
                const scrollEndPosition = productGrid.scrollWidth - productGrid.clientWidth;
                // Nếu sắp cuộn đến cuối, nhảy về đầu trước rồi mới cuộn
                if (productGrid.scrollLeft >= scrollEndPosition - cardWidth) {
                    productGrid.scrollLeft = (cardCountToClone - 1) * scrollAmount;
                }
                smoothScrollBy(productGrid, scrollAmount, 600); // 600ms duration
            });

            prevBtn.addEventListener('click', () => {
                // Nếu sắp cuộn đến đầu, nhảy về cuối trước rồi mới cuộn
                if (productGrid.scrollLeft <= scrollAmount) {
                    productGrid.scrollLeft = (cards.length + cardCountToClone) * scrollAmount;
                }
                smoothScrollBy(productGrid, -scrollAmount, 600); // 600ms duration
            });

            // Xử lý khi người dùng tự cuộn và dừng lại
            let scrollEndTimer;
            productGrid.addEventListener('scroll', () => {
                clearTimeout(autoScrollTimer); // Dừng auto-scroll nếu người dùng tự cuộn
                clearTimeout(scrollEndTimer);
                if (!isScrolling) {
                    scrollEndTimer = setTimeout(checkInfiniteLoop, 150);
                }
                autoScrollTimer = setTimeout(() => smoothScrollBy(productGrid, scrollAmount, 600), 5000); // Bắt đầu lại auto-scroll sau 5s
            });
        });
    };

    /**
     * --- MODULE 3: HIỆU ỨNG THANH TÌM KIẾM ---
     */
    const initSearchToggle = () => {
        const searchIcon = document.getElementById('search-icon');
        const searchForm = document.getElementById('search-form');
        const searchInput = document.getElementById('search-input');

        if (!searchIcon || !searchForm || !searchInput) return;

        searchIcon.addEventListener('click', (e) => {
            e.preventDefault();
            searchForm.classList.toggle('active');
            if (searchForm.classList.contains('active')) {
                searchInput.focus();
            }
        });

        // Đóng form khi click ra ngoài
        document.addEventListener('click', (e) => {
            if (!searchIcon.contains(e.target) && !searchForm.contains(e.target)) {
                searchForm.classList.remove('active');
            }
        });

        // Xử lý khi người dùng nhấn Enter trong ô tìm kiếm
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault(); // Ngăn hành vi mặc định của form
                const query = searchInput.value.trim();
                if (query) {
                    // Xác định trang tìm kiếm dựa trên ngôn ngữ hiện tại
                    const isEnglishPage = window.location.pathname.includes('-en.html');
                    const searchPage = isEnglishPage ? 'search-en.html' : 'search.html';
                    window.location.href = `${searchPage}?q=${encodeURIComponent(query)}`;
                }
            }
        });
    };

    /**
     * --- MODULE 4: HIỆU ỨNG KHI CUỘN TỚI (ANIMATE ON SCROLL) ---
     */
    const initAnimateOnScroll = () => {
        const animatedElements = document.querySelectorAll('.animate-on-scroll');
        if (animatedElements.length === 0) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1 // Kích hoạt khi 10% của phần tử hiện ra
        });

        animatedElements.forEach(el => observer.observe(el));
    };

    /**
     * --- MODULE 5.5: XỬ LÝ MENU DI ĐỘNG ---
     */
    const initMobileNav = () => {
        const nav = document.getElementById('mobile-nav');
        const openBtn = document.getElementById('nav-toggle-btn');
        const closeBtn = document.getElementById('nav-close-btn');

        if (!nav || !openBtn || !closeBtn) return;

        openBtn.addEventListener('click', () => {
            nav.classList.add('active');
        });

        closeBtn.addEventListener('click', () => {
            nav.classList.remove('active');
        });

        // Đóng menu khi click vào lớp phủ bên ngoài
        nav.addEventListener('click', (e) => {
            if (e.target === nav) {
                nav.classList.remove('active');
            }
        });
    };

    /**
     * --- MODULE 6: XỬ LÝ GIỎ HÀNG ---
     */
    const initCart = () => {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];

        const cartCountElement = document.querySelector('.cart-count');
        const cartItemsList = document.getElementById('cart-items-list');
        const cartSubtotalElement = document.getElementById('cart-subtotal');
        const cartEmptyElement = document.getElementById('cart-empty');
        const cartContentElement = document.getElementById('cart-content');

        // Lưu giỏ hàng vào localStorage
        const saveCart = () => {
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartCount();
            renderCartItems();
        };

        // Hiển thị các sản phẩm trong giỏ hàng trên trang cart.html
        const renderCartItems = () => {
            if (!cartItemsList || !cartSubtotalElement || !cartEmptyElement || !cartContentElement) return;

            if (cart.length === 0) {
                cartEmptyElement.style.display = 'block';
                cartContentElement.style.display = 'none';
            } else {
                cartEmptyElement.style.display = 'none';
                cartContentElement.style.display = 'block';

                cartItemsList.innerHTML = '';
                let subtotal = 0;

                cart.forEach(item => {
                    const itemTotal = item.price * item.quantity;
                    subtotal += itemTotal;

                    const cartItemHTML = `
                        <div class="cart-item" data-id="${item.id}">
                            <div class="cart-item-details">                                
                                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                                <div class="cart-item-info">
                                    <h4 class="cart-item-name">${item.name}</h4>
                                    <p class="cart-item-price">${new Intl.NumberFormat('vi-VN').format(item.price)}đ</p>
                                </div>
                            </div>
                            <div class="cart-item-quantity">
                                <button class="quantity-btn decrease-btn">-</button>
                                <input type="number" value="${item.quantity}" min="1" class="quantity-input">
                                <button class="quantity-btn increase-btn">+</button>
                            </div>
                            <p class="cart-item-total">${new Intl.NumberFormat('vi-VN').format(itemTotal)}đ</p>
                            <button class="cart-item-remove"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    `;
                    cartItemsList.insertAdjacentHTML('beforeend', cartItemHTML);
                });

                cartSubtotalElement.textContent = `${new Intl.NumberFormat('vi-VN').format(subtotal)}đ`;
            }
        };

        // Thêm trình lắng nghe sự kiện cho các hành động trong giỏ hàng
        const setupCartEventListeners = () => {
            if (!cartItemsList) return;

            cartItemsList.addEventListener('click', (e) => {
                const target = e.target;
                const cartItemElement = target.closest('.cart-item');
                if (!cartItemElement) return;

                const productId = cartItemElement.dataset.id;
                const itemIndex = cart.findIndex(item => item.id === productId);
                if (itemIndex === -1) return;

                // Xử lý nút xóa sản phẩm
                if (target.closest('.cart-item-remove')) {
                    const removedItemName = cart[itemIndex].name;
                    cart.splice(itemIndex, 1);
                    showToast(`Đã xóa "${removedItemName}" khỏi giỏ hàng.`);
                    saveCart();
                }

                // Xử lý nút tăng số lượng
                if (target.classList.contains('increase-btn')) {
                    cart[itemIndex].quantity++;
                    saveCart();
                }

                // Xử lý nút giảm số lượng
                if (target.classList.contains('decrease-btn')) {
                    if (cart[itemIndex].quantity > 1) {
                        cart[itemIndex].quantity--;
                        saveCart();
                    } else {
                        // Nếu số lượng là 1 và người dùng bấm giảm, coi như xóa
                        const removedItemName = cart[itemIndex].name;
                        cart.splice(itemIndex, 1);
                        showToast(`Đã xóa "${removedItemName}" khỏi giỏ hàng.`);
                        saveCart();
                    }
                }
            });

            cartItemsList.addEventListener('change', (e) => {
                if (e.target.classList.contains('quantity-input')) {
                    const cartItemElement = e.target.closest('.cart-item');
                    const productId = cartItemElement.dataset.id;
                    const itemIndex = cart.findIndex(item => item.id === productId);
                    if (itemIndex === -1) return;

                    let newQuantity = parseInt(e.target.value, 10);
                    if (isNaN(newQuantity) || newQuantity < 1) {
                        newQuantity = 1; // Đảm bảo số lượng luôn >= 1
                    }
                    cart[itemIndex].quantity = newQuantity;
                    saveCart();
                }
            });
        };

        // Xử lý modal thanh toán
        const initCheckoutModal = () => {
            const checkoutBtn = document.querySelector('.btn-checkout');
            const modal = document.getElementById('checkout-modal');
            if (!checkoutBtn || !modal) return;

            const closeBtn = modal.querySelector('.modal-close');
            const summaryItemsContainer = document.getElementById('modal-order-summary-items');
            const totalAmountElement = document.getElementById('modal-order-total-amount');
            const checkoutForm = document.getElementById('checkout-form');

            // Mở modal
            checkoutBtn.addEventListener('click', () => {
                if (cart.length === 0) {
                    showToast('Giỏ hàng của bạn đang trống!', true);
                    return;
                }

                // Xóa tóm tắt cũ
                summaryItemsContainer.innerHTML = '';
                let subtotal = 0;

                // Tạo tóm tắt đơn hàng mới từ giỏ hàng
                cart.forEach(item => {
                    const itemTotal = item.price * item.quantity;
                    subtotal += itemTotal;
                    const itemHTML = `
                        <div class="modal-order-item">
                            <span class="modal-order-item-name">${item.name} (x${item.quantity})</span>
                            <span class="modal-order-item-price">${new Intl.NumberFormat('vi-VN').format(itemTotal)}đ</span>
                        </div>
                    `;
                    summaryItemsContainer.insertAdjacentHTML('beforeend', itemHTML);
                });

                // Cập nhật tổng tiền
                totalAmountElement.textContent = `${new Intl.NumberFormat('vi-VN').format(subtotal)}đ`;

                modal.classList.add('active');
            });

            // Đóng modal
            const closeModal = () => modal.classList.remove('active');
            closeBtn.addEventListener('click', closeModal);
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    closeModal();
                }
            });

            // Xử lý submit form thanh toán
            checkoutForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const formData = new FormData(checkoutForm);
                const customerInfo = Object.fromEntries(formData.entries());

                const orderData = {
                    customer: customerInfo,
                    items: cart,
                    totalAmount: cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
                };

                try {
                    const response = await fetch('/DoAn1/backend/php/place_order.php', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(orderData)
                    });

                    const result = await response.json();
                    showToast(result.message, !result.success);

                    if (result.success) {
                        cart.length = 0; // Xóa sạch giỏ hàng
                        saveCart(); // Lưu lại giỏ hàng rỗng và cập nhật UI
                        closeModal();
                        checkoutForm.reset();
                    }
                } catch (error) {
                    console.error('Lỗi khi đặt hàng:', error);
                    showToast('Không thể kết nối đến máy chủ để đặt hàng.', true);
                }
            });
        };

        // Khởi chạy lần đầu
        updateCartCount();
        renderCartItems();
        setupCartEventListeners(); // Gọi hàm để kích hoạt các nút
        initCheckoutModal(); // Khởi tạo logic cho modal thanh toán
    };


    /**
     * --- MODULE 7: XỬ LÝ XÁC THỰC (ĐĂNG NHẬP/ĐĂNG KÝ) VỚI PHP ---
     */
    const initAuth = () => {
        const loginTabBtn = document.getElementById('login-tab-btn');
        const registerTabBtn = document.getElementById('register-tab-btn');
        const loginFormContainer = document.getElementById('login-form');
        const registerFormContainer = document.getElementById('register-form');
        const loginFormElement = document.getElementById('login-form-element');
        const registerFormElement = document.getElementById('register-form-element');

        if (!loginTabBtn || !registerTabBtn || !loginFormContainer || !registerFormContainer || !loginFormElement || !registerFormElement) {
            return;
        }

        loginTabBtn.addEventListener('click', () => {
            loginTabBtn.classList.add('active');
            registerTabBtn.classList.remove('active');
            loginFormContainer.classList.add('active');
            registerFormContainer.classList.remove('active');
        });

        registerTabBtn.addEventListener('click', () => {
            registerTabBtn.classList.add('active');
            loginTabBtn.classList.remove('active');
            registerFormContainer.classList.add('active');
            loginFormContainer.classList.remove('active');
        });

        registerFormElement.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(registerFormElement);
            const data = Object.fromEntries(formData.entries());

            try {
                const response = await fetch('/DoAn1/backend/php/register.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data),
                });
                const result = await response.json();
                showToast(result.message, !result.success);
                if (result.success) {
                    registerFormElement.reset();
                    loginTabBtn.click();
                }
            } catch (error) {
                console.error('Lỗi khi đăng ký:', error);
                showToast('Không thể kết nối đến máy chủ.', true);
            }
        });

        loginFormElement.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(loginFormElement);
            const data = Object.fromEntries(formData.entries());

            try {
                const response = await fetch('/DoAn1/backend/php/login.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data),
                });
                const result = await response.json();
                showToast(result.message, !result.success);

                if (result.success) {
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 1500);
                }
            } catch (error) {
                console.error('Lỗi khi đăng nhập:', error);
                showToast('Không thể kết nối đến máy chủ.', true);
            }
        });
    };

    /**
     * --- MODULE 8: CẬP NHẬT GIAO DIỆN VÀ ĐĂNG XUẤT ---
     */
    const checkLoginStatus = async (cartModule) => {
        try {
            const response = await fetch('/DoAn1/backend/php/check_session.php');
            const result = await response.json();

            if (result.loggedIn) {
                // Cập nhật lời chào và nút đăng xuất
                const accountLink = document.querySelector('.header__actions a[href*="account.html"]');

                if (accountLink) {
                    // Tạo một div để chứa nội dung mới, giúp xử lý sự kiện dễ dàng hơn
                    const isEnglishPage = window.location.pathname.includes('-en.html');
                    const greeting = isEnglishPage ? `Hello, ${result.firstName}` : `Chào, ${result.firstName}`;
                    const logoutText = isEnglishPage ? 'Logout' : 'Đăng xuất';

                    const userActionsWrapper = document.createElement('div');
                    userActionsWrapper.className = 'user-actions-wrapper'; // Thêm class để có thể style nếu cần
                    userActionsWrapper.innerHTML = `
                        <span>${greeting}</span>
                        <div class="user-dropdown">
                            <a href="#" id="logout-btn">${logoutText}</a>
                        </div>
                    `;

                    // Thay thế link "Tài khoản" cũ bằng nội dung mới
                    accountLink.parentNode.replaceChild(userActionsWrapper, accountLink);

                    // Gắn sự kiện cho nút đăng xuất mới
                    const logoutBtn = userActionsWrapper.querySelector('#logout-btn');
                    logoutBtn.addEventListener('click', async (e) => {
                        e.preventDefault();
                        await fetch('/DoAn1/backend/php/logout.php');
                        showToast('Bạn đã đăng xuất.');
                        setTimeout(() => { window.location.href = 'index.html'; }, 1500);
                    });
                }

                // Nếu là admin, thêm link tới trang admin
                // CHỈ thêm link Dashboard nếu admin đang ở trên các trang quản trị
                const isAdminPage = window.location.pathname.includes('admin.html') || 
                                    window.location.pathname.includes('dashboard.html') ||
                                    window.location.pathname.includes('user-management.html');
                if (result.role === 'admin' && !isAdminPage) {
                    const userActionsWrapper = document.querySelector('.user-actions-wrapper');
                    if (userActionsWrapper) {
                        const adminLink = `<a href="dashboard.html" class="admin-link" style="margin-left: 10px; font-weight: normal; text-decoration: underline;">(Quản trị)</a>`;
                        userActionsWrapper.querySelector('span').insertAdjacentHTML('afterend', adminLink);
                    }
                }
                
                // Hiển thị nút Lịch sử đơn hàng trên trang giỏ hàng
                const orderHistoryLink = document.getElementById('order-history-link');
                if (orderHistoryLink) {
                    orderHistoryLink.style.display = 'inline-block';
                }
            }
        } catch (error) {
            console.error("Lỗi khi kiểm tra session:", error);
        }
    };

    /**
     * --- MODULE 9: XỬ LÝ CHUYỂN ĐỔI NGÔN NGỮ ---
     * Module này xử lý việc chuyển đổi giữa tiếng Việt và tiếng Anh.
     
     */
    const initLanguageSwitcher = () => {
        const langSwitches = document.querySelectorAll('.lang-switch');
        if (langSwitches.length === 0) return;

        const currentPath = window.location.pathname;
        const pathSegments = currentPath.split('/');
        const currentPageFile = pathSegments.pop() || 'index.html'; // Mặc định là index.html nếu rỗng

        // Hàm chuyển hướng đến ngôn ngữ được chỉ định
        const redirectToLang = (lang) => {
            // Lưu lựa chọn vào localStorage
            localStorage.setItem('language', lang);

            let newPageFile = currentPageFile;

            if (lang === 'en') {
                // Nếu trang hiện tại chưa phải là tiếng Anh, thêm hậu tố '-en'
                if (!currentPageFile.includes('-en.html')) {
                    newPageFile = currentPageFile.replace('.html', '-en.html');
                }
            } else { // lang === 'vi'
                // Nếu trang hiện tại là tiếng Anh, loại bỏ hậu tố '-en'
                if (currentPageFile.includes('-en.html')) {
                    newPageFile = currentPageFile.replace('-en.html', '.html');
                }
            }

            // Chỉ chuyển hướng nếu tên tệp thay đổi
            if (newPageFile !== currentPageFile) {
                const newPath = [...pathSegments, newPageFile].join('/');
                window.location.href = newPath;
            }
        };

        // Gắn sự kiện click cho các nút chuyển đổi ngôn ngữ
        langSwitches.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const targetLang = e.target.dataset.lang;
                redirectToLang(targetLang);
            });
        });

        // Tự động kiểm tra và chuyển hướng khi tải trang
        const preferredLang = localStorage.getItem('language');
        const isCurrentPageEn = currentPageFile.includes('-en.html');

        if (preferredLang === 'en' && !isCurrentPageEn) redirectToLang('en');
        if (preferredLang === 'vi' && isCurrentPageEn) redirectToLang('vi');
    };

    /**
     * --- MODULE 10: NÚT QUAY VỀ ĐẦU TRANG (BACK TO TOP) ---
     */
    const initBackToTop = () => {
        const backToTopBtn = document.getElementById('back-to-top');
        if (!backToTopBtn) return;

        // Hiển thị nút khi cuộn xuống
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) { // Hiện nút sau khi cuộn 300px
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        });

        // Cuộn lên đầu trang khi nhấn nút
        backToTopBtn.addEventListener('click', (e) => {
            e.preventDefault();

            const duration = 800; // Thời gian cuộn (ms), bạn có thể tăng/giảm để điều chỉnh tốc độ
            const start = window.scrollY;
            const startTime = 'now' in window.performance ? performance.now() : new Date().getTime();

            // Hàm easing để tạo hiệu ứng mượt mà (bắt đầu và kết thúc chậm)
            const easeInOutQuad = (t, b, c, d) => {
                t /= d / 2;
                if (t < 1) return c / 2 * t * t + b;
                t--;
                return -c / 2 * (t * (t - 2) - 1) + b;
            };

            const scroll = () => {
                const now = 'now' in window.performance ? performance.now() : new Date().getTime();
                const time = Math.min(1, ((now - startTime) / duration));
                const timeFunction = easeInOutQuad(time * duration, 0, 1, duration);
                
                window.scrollTo(0, Math.ceil((timeFunction * (0 - start)) + start));

                if (window.scrollY !== 0) {
                    requestAnimationFrame(scroll);
                }
            };

            requestAnimationFrame(scroll);
        });
    };

    /**
     * --- MODULE 11: NÚT TRÁI TIM VÀ POPOVER LIÊN HỆ ---
     */
    const initContactHeart = () => {
        const heartBtn = document.getElementById('floating-heart-btn');
        const contactPopover = document.getElementById('contact-popover');

        if (!heartBtn || !contactPopover) return;

        heartBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Ngăn sự kiện click lan ra document
            contactPopover.classList.toggle('active');
        });

        // Đóng popover khi click ra ngoài
        document.addEventListener('click', (e) => {
            if (!heartBtn.contains(e.target) && !contactPopover.contains(e.target)) {
                contactPopover.classList.remove('active');
            }
        });
    };

    let allProducts = [];


/**
     * --- MODULE 12: KHỞI TẠO SLIDESHOW SUPERTRAMP ---
     */
    const initSupertrampSlider = () => {
        // Thêm điều kiện bảo vệ: Chỉ chạy nếu có phần tử slider trên trang
        const swiperElement = document.querySelector(".supertrampSwiper");
        if (!swiperElement) return;

        const swiper = new Swiper(".supertrampSwiper", {
            effect: "coverflow", // Hiệu ứng 3D đẹp mắt
            grabCursor: true,
            centeredSlides: true,
            slidesPerView: "auto",
            loop: true,
            autoplay: {
                delay: 2500,
                disableOnInteraction: false,
            },
            pagination: {
                el: ".swiper-pagination",
                clickable: true,
            },
            coverflowEffect: {
                rotate: 40, // Giảm độ nghiêng của các slide bên cạnh
                stretch: 10, // Tăng khoảng cách giữa các slide
                depth: 150, // Tăng chiều sâu 3D
                modifier: 1,
                slideShadows: true,
            },
        });
    };

    /**
     * --- MODULE 13: HIỆU ỨNG HOẠT ẢNH CHO LƯỚI SẢN PHẨM TĨNH ---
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
                        card.style.transitionDelay = `${index * 100}ms`;
                        card.classList.add('visible');
                    });
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        productGrids.forEach(grid => observer.observe(grid));
    };

    /**
     * --- MODULE 14: HIỆU ỨNG HOẠT ẢNH CHO TIMELINE COLLECTION ---
     */
    const initTimelineAnimation = () => {
        const timelineGrids = document.querySelectorAll('.timeline-grid');
        if (timelineGrids.length === 0) return;

        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const items = entry.target.querySelectorAll('.timeline-item');
                    items.forEach((item, index) => {
                    item.style.transitionDelay = `${index * 120}ms`; // Tăng độ trễ để hiệu ứng rõ ràng hơn
                        item.classList.add('visible');
                    });
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        timelineGrids.forEach(grid => observer.observe(grid));
    };
    
    /**
     * --- MODULE 15: HIỆU ỨNG PARALLAX CHO BANNER BỘ SƯU TẬP ---
     * Tạo hiệu ứng ảnh nền di chuyển chậm hơn khi cuộn trang.
     */
    const initParallaxBanner = () => {
        // Chỉ tìm banner trên các trang collection
        const banner = document.querySelector('.collection-banner');
        if (!banner) return; // Nếu không có banner, không làm gì cả

        window.addEventListener('scroll', () => {
            // Lấy vị trí cuộn hiện tại của trang
            const scrollY = window.scrollY;
            
            // Chỉ thực hiện hiệu ứng khi banner còn trong tầm nhìn để tối ưu
            // offsetHeight là chiều cao của banner
            if (scrollY < banner.offsetHeight + 100) {
                // Di chuyển nền theo chiều dọc với tốc độ bằng 1/2 tốc độ cuộn
                // Bạn có thể điều chỉnh giá trị 0.5 để hiệu ứng nhanh/chậm hơn
                banner.style.backgroundPositionY = `${scrollY * 0.5}px`;
            }
        });
    };


    // --- KHỞI CHẠY CÁC MODULE ---
    initStickyHeader();
    initProductSliders();
    initSearchToggle();
    initAnimateOnScroll();
    initMobileNav();
    initCart(); // Khởi tạo các chức năng trên trang giỏ hàng
    initializeAddToCartButtons(); // Kích hoạt các nút "Thêm vào giỏ" trên các trang tĩnh

    initAuth(); // Khởi tạo lại form đăng ký/đăng nhập

    // Kiểm tra trạng thái đăng nhập khi trang tải và cập nhật UI/giỏ hàng
    checkLoginStatus();
    initLanguageSwitcher(); // Khởi chạy module ngôn ngữ
    initBackToTop(); // Khởi chạy nút Back to Top
    initContactHeart(); // Khởi chạy nút trái tim
    initSupertrampSlider(); // Khởi chạy slider Supertramp
    initProductCardAnimation(); // Khởi chạy hiệu ứng cho lưới sản phẩm tĩnh
    initTimelineAnimation(); // Khởi chạy hiệu ứng cho timeline
    initParallaxBanner(); // Khởi chạy hiệu ứng parallax

});