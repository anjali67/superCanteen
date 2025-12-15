export const BASE_URL = "https://api.supercanteen.in/api"
export const IMG_URL = "https://api.supercanteen.in/";
export const LOGINAPI = `${BASE_URL}/users/auth`
export const SIGNUPAPI = `${BASE_URL}/users/signup`
export const SENDRESETPASSWORDOTP = `${BASE_URL}/users/sendResetPassword-otp`
export const FORGOTPASSWORD = `${BASE_URL}/users/forgot-password`
export const GETALLCATEGORIES = `/category/getAllCategories`
export const GETALLBRANDS = `/brand/getAllBrands`
export const PRODUCTBYID = `/products/getProductById`
export const PRODUCTBYCATEGORY = '/products/allProducts?category='
export const FETCHPRODUCTBYSUBCATEGORY = '/products/allProducts?subCategory='
export const GETALLSUBCATEGORIES = '/subcategories/getAllsubCategoriesList'
export const FETCHPRODUCTS ='/products/fetchProducts?keyword='
export const GETALLPRODUCTS = '/products/allProducts?search='
export const POPULARPRODUCTS = '/products/allProducts?limit=6&sort=-popularity'
export const GETPRODUCTBYSEGMENT = '/segment/segmentsBySubCategory/'
export const GET_PRODUCT_BY_SEGMENT = '/products/allProducts?segment='
export const GET_PRODUCT_BY_BRAND = '/products/allProducts?brand='
export const CART_BASE = `${BASE_URL}/cart`;
export const ADD_TO_WISHLIST = '/wishlist/addToWishlist';
export const REMOVE_FROM_WISHLIST = '/wishlist/removeProductFromWishlist';
export const GET_WHISHLIST_BY_USERID = '/wishlist/getWishlistByUserId'
export const ADD_MULTIPLE_ADDRESS = '/users/add-Addresses';
export const DELETE_ADDRESS_BY_USERID = '/users/delete-AddressByUserId';
export const UPDATE_ADDRESS_BY_USERID = '/users/update-AddressByUserId';
export const GET_ALL_COUPONS = '/coupon/get-allCoupon'
export const GET_COUPON_BY_ID = '/coupon/get-couponById'
export const GET_PROFILE = '/users/get-Profile'
export const GET_USER_ADDRESS = '/users/get-userProfileAddress'
export const UPDATE_PROFILE = '/users/update-Profile'
export const GET_ALL_SECTIONS = '/section/getAllActiveSections'
export const CREATE_ORDER = '/orders/createOrder'
export const GET_RAZORPAY_KEY = '/orders/getRazorPayKey'
export const VERIFY_PAYMENT = '/orders/verify-payment'
export const GET_ORDER_BY_USERID = '/orders/getOrdersByUserId'
export const GET_ORDER_BY_ID = '/orders/getOrderById'
export const CANCEL_ORDER_BY_USER = '/orders/cancelOrderByUser'
export const GET_NOTIFICATIONS = '/notification/getNotifications'
export const UNREAD_COUNT = '/notification/unread-notificationCount'
export const MARK_AS_READ = '/notification/markAsReadById'
export const MARK_ALL_READ = '/notification/markAllAsRead/user'
export const SAVE_FCM_TOKEN = '/users/save-token'
export const BUG_REPORT = 'bug-report/submitBugReport'
export const CONTACT_US = '/users/create-contactUs'
export const ALLPRODUCTS = '/products/allProducts?'
export const PRODUCT_SEARCH = '/products/productSearch?query=';
export const APPLY_OFFER  = '/offer/apply-offer'
export const REMOVE_OFFER = '/offer/remove-offer'
export const GET_ACTIVE_OFFERS = '/offer/getActiveOffersForUser';
export const GET_SHIPPING_RATE  = '/shipping/getShippingRate'




