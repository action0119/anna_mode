document.addEventListener("DOMContentLoaded", function () {
  /* GNB 카테고리 슬라이드다운 (메뉴바 전체에 걸친 하나의 흰색 박스) */
  var gnb = document.querySelector(".gnb");
  var gnbDropdown = document.querySelector(".gnb_dropdown");
  var hasSubItems = document.querySelectorAll(".gnb li.has_sub");
  var panels = document.querySelectorAll(".gnb_dropdown_panel");

  hasSubItems.forEach(function (item) {
    item.addEventListener("mouseenter", function () {
      var menu = item.getAttribute("data-menu");

      panels.forEach(function (panel) {
        panel.classList.toggle("active", panel.getAttribute("data-panel") === menu);
      });

      gnbDropdown.classList.add("open");
    });
  });

  gnb.addEventListener("mouseleave", function () {
    gnbDropdown.classList.remove("open");
  });

  /* 메인 배너 슬라이드 */
  var mainAd = document.querySelector(".main_ad");
  var slideList = document.querySelector(".main_ad_list");
  var slides = slideList.querySelectorAll("li");
  var slideCount = slides.length;

  // 무한 루프를 위해 첫 슬라이드를 복제해서 맨 뒤에 붙임
  var firstClone = slides[0].cloneNode(true);
  slideList.appendChild(firstClone);

  var slideWidth = mainAd.clientWidth;
  var current = 0;

  slideList.style.width = slideWidth * (slideCount + 1) + "px";

  function goToSlide(index, withTransition) {
    slideList.style.transition = withTransition
      ? "transform 0.6s ease-in"
      : "none";
    slideList.style.transform = "translateX(-" + slideWidth * index + "px)";
  }

  goToSlide(0, false);

  setInterval(function () {
    current++;
    goToSlide(current, true);

    // 복제된 슬라이드까지 이동했으면, 전환이 끝난 뒤 자연스럽게 첫 슬라이드로 복귀
    if (current === slideCount) {
      slideList.addEventListener(
        "transitionend",
        function handler() {
          current = 0;
          goToSlide(0, false);
          slideList.removeEventListener("transitionend", handler);
        },
        { once: true }
      );
    }
  }, 3000);

  /* sub_ad 드래그(양방향) + 자동 슬라이드 */
  var subAdCon = document.querySelector(".sub_ad_con");
  var subAdList = document.querySelector(".sub_ad_con ul");

  if (subAdCon && subAdList) {
    var subItems = subAdList.querySelectorAll("li");
    var itemWidth = subItems[0].offsetWidth + 20; // 아이템 너비 + margin-left
    var visibleCount = Math.round(subAdCon.clientWidth / itemWidth);
    var maxOffset = (subItems.length - visibleCount) * itemWidth;

    var offset = 0;
    var isDown = false;
    var startX = 0;
    var startOffset = 0;
    var autoSlideTimer = null;

    function clamp(value, min, max) {
      return Math.max(min, Math.min(max, value));
    }

    function setOffset(value, transition) {
      subAdList.style.transition = transition ? "transform 0.6s linear" : "none";
      subAdList.style.transform = "translateX(-" + value + "px)";
    }

    function startAutoSlide() {
      autoSlideTimer = setInterval(function () {
        offset += itemWidth;
        if (offset > maxOffset) {
          offset = 0;
        }
        setOffset(offset, true);
      }, 5000);
    }

    function stopAutoSlide() {
      clearInterval(autoSlideTimer);
    }

    startAutoSlide();

    subAdCon.addEventListener("mousedown", function (e) {
      e.preventDefault(); // 이미지 네이티브 드래그(고스트) 방지
      isDown = true;
      subAdCon.classList.add("dragging");
      startX = e.pageX;
      startOffset = offset;
      stopAutoSlide();
      setOffset(offset, false);
    });

    subAdCon.addEventListener("mousemove", function (e) {
      if (!isDown) return;
      e.preventDefault();
      var moveX = e.pageX - startX; // 오른쪽으로 드래그(+)하면 이전 상품, 왼쪽(-)이면 다음 상품
      offset = clamp(startOffset - moveX, 0, maxOffset);
      setOffset(offset, false);
    });

    function endDrag() {
      if (!isDown) return;
      isDown = false;
      subAdCon.classList.remove("dragging");

      // 가장 가까운 아이템 위치로 스냅
      offset = clamp(Math.round(offset / itemWidth) * itemWidth, 0, maxOffset);
      subAdList.style.transition = "transform 0.3s ease-out";
      subAdList.style.transform = "translateX(-" + offset + "px)";

      startAutoSlide();
    }

    subAdCon.addEventListener("mouseup", endDrag);
    subAdCon.addEventListener("mouseleave", endDrag);
  }
});
