const imageGallery = document.querySelector('.image--container');
const imageContainer = document.querySelector('.image--selection');
const loading = '<h1 class="loader">Loading...</h1>';
const allInfo = document.querySelector('.product');
const allBtns = document.querySelector('.basket');
const button = document.querySelector('.button');
const plus = document.querySelector('.bt_plus');
const minus = document.querySelector('.bt_minus');
const input = document.querySelector('.quantity');
const label = document.querySelector('.label--container');
const selected = document.querySelector('.quantity_inner');
const next = document.querySelector('.btn_next');
const previous = document.querySelector('.btn_prev');

// Подставляются, если API товара недоступен.
const demoProduct = {
  title: 'Демонстрационный товар',
  descr: 'API товара недоступен, поэтому показаны вымышленные демонстрационные данные.',
  priceold: '120',
  price: '99',
  quantity: '3',
  images: JSON.stringify([1, 2, 3].map((n) => ({ img: `./demo/photo-${n}.svg` }))),
};

let imageUrls = [];
let currentImage = 0;
let stock = 0;
let inCart = 0;

function blockSelector() {
  label.innerHTML = 'Товара нет в наличии!';
  allBtns.classList.add('disabled');
  selected.classList.add('thisQuantity');
  button.classList.add('disabledBtn');
}

const updateArrows = () => {
  previous.style.visibility = currentImage > 0 ? 'visible' : 'hidden';
  next.style.visibility = currentImage < imageUrls.length - 1 ? 'visible' : 'hidden';
};

const showImage = (index) => {
  currentImage = index;
  imageGallery.innerHTML = `<img src="${imageUrls[index]}" class="animate-entrance image--gallery" alt="Фото товара ${index + 1}">`;
  const image = imageGallery.children[0];
  setTimeout(() => {
    image.classList.remove('animate-entrance');
  }, 800);
  updateArrows();
};

const createImageGallery = (product) => {
  imageUrls = JSON.parse(product.images).map((urls) => urls.img);
  stock = Number(product.quantity) || 0;
  showImage(0);
  imageContainer.innerHTML = imageUrls
    .map((url) => `<img src="${url}" alt="url" class="image__item" />`)
    .join('');
  if (stock === 0) {
    blockSelector();
  }
  allInfo.insertAdjacentHTML('afterbegin', `<div class="productInfo">
    <h2 class="postTitle">${product.title}</h2>
    <p>
    ${product.descr}
    </p>
    <strike>${product.priceold} $</strike> 
    ${product.price} $
  </div>
`);
};

const showImages = () => {
  if (imageContainer.children.length === 0) imageContainer.innerHTML = loading;
  fetch('https://store.tildacdn.com/api/tgetproduct/')
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then(createImageGallery)
    .catch((e) => {
      console.log(e);
      createImageGallery(demoProduct);
    });
};

document.addEventListener('DOMContentLoaded', showImages);

document.addEventListener('click', (e) => {
  e.preventDefault();
  // Пока товар не загружен, кнопки ничего не делают.
  if (imageUrls.length === 0) return;
  const available = stock - inCart;
  if (e.target === plus) {
    if (+input.value < available) {
      input.value = +input.value + 1;
    }
    if (+input.value === available) {
      label.innerHTML = 'В наличии больше нет!';
    }
  }
  if (e.target === minus) {
    label.innerHTML = '';
    if (+input.value > 0) {
      input.value = +input.value - 1;
    }
  }
  if (e.target === button && +input.value > 0) {
    inCart += +input.value;
    if (inCart >= stock) {
      blockSelector();
    } else {
      label.innerHTML = '';
    }
    document.querySelector('.item-count').textContent = inCart;
    input.value = 0;
  }
  if (e.target.parentNode === imageContainer && e.target.src) {
    showImage(Array.from(imageContainer.children).indexOf(e.target));
  }
  if (e.target === next && currentImage < imageUrls.length - 1) {
    showImage(currentImage + 1);
  }
  if (e.target === previous && currentImage > 0) {
    showImage(currentImage - 1);
  }
}, false);
