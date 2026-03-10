$(document).ready(function () {
    // *****************************************************
    // 사이드바
    // *****************************************************
    const $sidebar = $(".sidebar");

    $sidebar.each(function () {
        const $root = $(this);
        const $iconMenu = $root.find(".sidebar-icomenu");
        const $textSidebar = $root.find(".text-sidebar");
        const $menuGroups = $root.find(".menu-group");

        function closeBranch($item) {
            const $branch = $item.add($item.find(".menu-item"));
            $branch.removeClass("open");
            $branch.children(".menu-link").attr("aria-expanded", "false").removeClass("is-active");
        }

        function openItem($item) {
            const $children = $item.children(".menu-children");
            if (!$children.children(".menu-item").length) return;

            $item.addClass("open");
            $item.children(".menu-link").attr("aria-expanded", "true");
        }

        function resetTree() {
            $menuGroups.removeClass("on");
            $root.find(".menu-item.open").each(function () {
                closeBranch($(this));
            });
            $root.find(".menu-link").removeClass("is-active");
        }

        $iconMenu.on("click", function () {
            const $current = $(this);
            const targetGroup = $current.data("menu");
            const isActive = $current.hasClass("on");

            $iconMenu.removeClass("on");
            resetTree();

            if (isActive) {
                $textSidebar.removeClass("is-open");
                $current.closest(".icon-sidebar").css("padding-right", "40px");
                return;
            }

            $current.addClass("on");
            $textSidebar.addClass("is-open");
            $current.closest(".icon-sidebar").css("padding-right", "0");
            $menuGroups.filter('[data-menu="' + targetGroup + '"]').addClass("on");
        });

        $root.on("click", ".menu-link", function (event) {
            const $link = $(this);
            const $item = $link.closest(".menu-item");
            const $children = $item.children(".menu-children");
            const $group = $item.closest(".menu-group");
            const hasChildren = $children.children(".menu-item").length > 0;

            if (!hasChildren) {
                $group.find(".menu-link").removeClass("is-active");
                $link.addClass("is-active");
                return;
            }

            event.preventDefault();

            const isOpen = $item.hasClass("open");

            $group.find(".menu-link").removeClass("is-active");
            $item.siblings(".menu-item.open").each(function () {
                closeBranch($(this));
            });
            $children.find(".menu-item.open").each(function () {
                closeBranch($(this));
            });

            if (isOpen) {
                closeBranch($item);
                return;
            }

            openItem($item);
        });
    });
    // *****************************************************
    // 드롭박스 컴포넌트
    // *****************************************************
    function isDisabled(el) {
        return el.classList.contains("disabled") || el.classList.contains("readonly") || el.closest(".dropbox")?.classList.contains("disabled") || el.closest(".dropbox")?.classList.contains("readonly");
    }

    function initDropbox(root) {
        const dropboxes = root.querySelectorAll('[data-component="dropbox"]');
        if (!dropboxes.length) return;

        const closeOthers = (current) => {
            dropboxes.forEach((box) => {
                if (box === current) return;
                box.classList.remove("active", "open-up");
                box.querySelector(".dropbox-option")?.classList.remove("active");
            });
        };
        const setOpenDirection = (dropbox, option) => {
            if (!dropbox.closest(".pagination-area")) {
                dropbox.classList.remove("open-up");
                return;
            }

            const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
            const dropboxRect = dropbox.getBoundingClientRect();

            const wasActive = option.classList.contains("active");
            if (!wasActive) {
                option.style.visibility = "hidden";
                option.style.display = "block";
            }

            const optionHeight = option.getBoundingClientRect().height;

            if (!wasActive) {
                option.style.removeProperty("display");
                option.style.removeProperty("visibility");
            }

            const gap = 8;
            const spaceBelow = viewportHeight - dropboxRect.bottom - gap;
            const spaceAbove = dropboxRect.top - gap;
            const shouldOpenUp = spaceBelow < optionHeight && spaceAbove > spaceBelow;

            dropbox.classList.toggle("open-up", shouldOpenUp);
        };
        dropboxes.forEach((dropbox) => {
            // 중복 바인딩 방지
            if (dropbox.dataset.dropboxInitialized === "true") return;
            dropbox.dataset.dropboxInitialized = "true";

            const option = dropbox.querySelector(".dropbox-option");
            const text = dropbox.querySelector(".selected-text");
            if (!option || !text) return;

            const isMulti = dropbox.classList.contains("dropbox-multi");
            const placeholder = text.innerText.trim();

            // 열기/닫기
            dropbox.addEventListener("click", (e) => {
                if (isDisabled(dropbox)) return;
                e.stopPropagation();

                const willOpen = !dropbox.classList.contains("active");

                closeOthers(dropbox); // 다른 드롭박스 닫기
                if (willOpen) setOpenDirection(dropbox, option);

                dropbox.classList.toggle("active");
                option.classList.toggle("active");

                if (!dropbox.classList.contains("active")) {
                    dropbox.classList.remove("open-up");
                }
            });

            // 옵션 클릭
            option.querySelectorAll("li").forEach((li) => {
                li.addEventListener("click", (e) => {
                    if (isDisabled(dropbox)) return;
                    e.stopPropagation();

                    if (isMulti) {
                        // ===== 다중 =====
                        li.classList.toggle("selected");

                        const selectedLabels = Array.from(option.querySelectorAll("li.selected")).map((el) => el.innerText.trim());

                        if (selectedLabels.length) {
                            text.innerText = selectedLabels.join(", ");
                            dropbox.classList.add("has-value");
                        } else {
                            text.innerText = placeholder;
                            dropbox.classList.remove("has-value");
                        }
                    } else {
                        // ===== 단일 =====
                        text.innerText = li.innerText.trim();
                        option.querySelectorAll("li").forEach((el) => el.classList.remove("selected"));
                        li.classList.add("selected");

                        dropbox.classList.add("has-value");
                        dropbox.classList.remove("active", "open-up");
                        option.classList.remove("active");
                    }
                });
            });
        });
        // 바깥 클릭 시 닫기
        if (document.documentElement.dataset.dropboxOutsideBound !== "true") {
            document.documentElement.dataset.dropboxOutsideBound = "true";
            document.addEventListener("click", (e) => {
                if (e.target.closest(".dropbox")) return;
                document.querySelectorAll('[data-component="dropbox"].active').forEach((el) => el.classList.remove("active", "open-up"));
                document.querySelectorAll(".dropbox-option.active").forEach((el) => el.classList.remove("active"));
            });
        }
    }
    initDropbox(document);

    // *****************************************************
    // 드롭박스 컴포넌트
    // *****************************************************
    // *****************************************************
    // search 포커스 효과 및 검색결과 예시
    // *****************************************************

    // 1. search 포커스
    const searchInputs = document.querySelectorAll(".searchbox input");

    searchInputs.forEach((input) => {
        const box = input.closest(".searchbox");
        if (!box) return;

        const syncState = () => {
            const isDisabled = input.disabled || box.classList.contains("disabled");
            const isReadonly = input.readOnly || box.classList.contains("readonly");

            input.disabled = isDisabled;
            input.readOnly = isReadonly;

            box.classList.toggle("disabled", isDisabled);
            box.classList.toggle("readonly", isReadonly);
        };

        syncState();

        input.addEventListener("focus", () => {
            if (input.disabled || input.readOnly) return;
            box.classList.add("active");
        });

        input.addEventListener("blur", () => {
            box.classList.remove("active", "open-up");
        });
    });

    const searchBtns = document.querySelectorAll(".searchicobtn");
    const resultTxts = document.querySelectorAll(".resultTxt");

    searchBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            const box = btn.closest(".searchbox");
            const input = box ? box.querySelector("input") : null;
            if (!input || input.disabled || input.readOnly) return;

            box.classList.add("active");
        });
    });

    // *****************************************************
    // textarea 글자 수 제한
    // *****************************************************

    $(".textcol").each(function () {
        const $textarea = $(this);
        const $count = $textarea.next(".count");
        if (!$count.length) return;

        const update = function () {
            $count.text("(" + $textarea.val().length + " / 999)");
        };

        $textarea.on("input", update);
        update();
    });

    // *****************************************************
    // 파일업로드
    // *****************************************************
    const fileBoxes = document.querySelectorAll(".filebox");

    fileBoxes.forEach((box) => {
        const btnUpload = box.querySelector('input[type="file"]');
        const label = box.querySelector(".upload-label");
        const fileText = box.querySelector(".upload-input");
        if (!btnUpload) return;

        box.addEventListener("click", (event) => {
            if (event.target === btnUpload) return;
            if (label && label.contains(event.target)) return;
            btnUpload.click();
        });

        btnUpload.addEventListener("change", () => {
            const fileName = btnUpload.files[0]?.name || "";
            if (fileText) fileText.textContent = fileName;
        });
    });

    // *****************************************************
    // 테이블 체크박스 전체 선택 + 행 클릭 선택
    // *****************************************************
    $(document).on("change", ".table thead .chk-input", function () {
        const $headCheckbox = $(this);
        const $table = $headCheckbox.closest(".table");
        const isChecked = $headCheckbox.prop("checked");

        const $bodyCheckboxes = $table.find("tbody .chk-input").filter(":not(:disabled)");
        $bodyCheckboxes.prop("checked", isChecked);
        $headCheckbox.prop("indeterminate", false);
    });

    $(document).on("change", ".table tbody .chk-input", function () {
        const $bodyCheckbox = $(this);
        const $table = $bodyCheckbox.closest(".table");
        const $headCheckbox = $table.find("thead .chk-input").first();
        if (!$headCheckbox.length) return;

        const $bodyCheckboxes = $table.find("tbody .chk-input").filter(":not(:disabled)");
        const total = $bodyCheckboxes.length;
        const checked = $bodyCheckboxes.filter(":checked").length;

        $headCheckbox.prop("checked", total > 0 && checked === total);
        $headCheckbox.prop("indeterminate", checked > 0 && checked < total);
    });

    $(document).on("click", ".table tbody tr", function (event) {
        const $target = $(event.target);
        if ($target.closest("a, button, input, select, textarea, label").length) return;

        const $row = $(this);
        if ($row.is(".disabled, .zero, .nonebg")) return;

        const $checkbox = $row.find(".chk-input").filter(":not(:disabled)").first();
        if (!$checkbox.length) return;

        $checkbox.prop("checked", !$checkbox.prop("checked")).trigger("change");
    });

    // *****************************************************
    // 페이지네이션 active 관리
    // *****************************************************
    const paginations = document.querySelectorAll(".pagination");
    paginations.forEach((pagination) => {
        if (pagination.dataset.paginationInitialized === "true") return;
        pagination.dataset.paginationInitialized = "true";

        pagination.addEventListener("click", (event) => {
            const pageButton = event.target.closest(".pagenum");
            if (pageButton && pagination.contains(pageButton)) {
                pagination.querySelectorAll(".pagenum.active").forEach((btn) => btn.classList.remove("active"));
                pagination.querySelectorAll(".firstpageico.active, .previco.active, .nextico.active, .lastpageico.active").forEach((el) => el.classList.remove("active"));
                pageButton.classList.add("active");
                return;
            }

            const arrow = event.target.closest(".pagearrow");
            if (!arrow || !pagination.contains(arrow)) return;

            const icon = arrow.querySelector(".firstpageico, .previco, .nextico, .lastpageico");
            if (!icon) return;

            const pageButtons = Array.from(pagination.querySelectorAll(".pagenum"));
            if (!pageButtons.length) return;

            let currentIndex = pageButtons.findIndex((btn) => btn.classList.contains("active"));
            if (currentIndex === -1) currentIndex = 0;

            let nextIndex = currentIndex;
            if (icon.classList.contains("firstpageico")) {
                nextIndex = 0;
            } else if (icon.classList.contains("lastpageico")) {
                nextIndex = pageButtons.length - 1;
            } else if (icon.classList.contains("previco")) {
                nextIndex = Math.max(0, currentIndex - 1);
            } else if (icon.classList.contains("nextico")) {
                nextIndex = Math.min(pageButtons.length - 1, currentIndex + 1);
            }

            pagination.querySelectorAll(".pagenum.active").forEach((btn) => btn.classList.remove("active"));
            pagination.querySelectorAll(".firstpageico.active, .previco.active, .nextico.active, .lastpageico.active").forEach((el) => el.classList.remove("active"));
            pageButtons[nextIndex].classList.add("active");
        });
    });

    // *****************************************************
    // 오른쪽 팝업 패널 열기
    // *****************************************************
    $(".btn.rightpanel").on("click", function () {
        const targetSelector = $(this).data("target");
        const $targetPop = targetSelector ? $(targetSelector) : $(".layerPop.right").first();
        if (!$targetPop.length) return;
        $targetPop.css("display", "flex");
        queueSyncPanelContentsScrollState();
    });
    //팝업 닫기
    $(document).on("click", ".layerPop .popBg", function () {
        $(this).closest(".layerPop").css("display", "none");
    });
    // *****************************************************
    // tab 기능
    // *****************************************************
    const $tabButtons = $(".tab-btn");
    const $tabPanels = $(".tab-panel");

    $tabButtons.on("click", function () {
        const $button = $(this);
        const targetSelector = $button.attr("data-tab-target");

        $tabButtons.removeClass("is-active").attr("aria-selected", "false");
        $button.addClass("is-active").attr("aria-selected", "true");

        $tabPanels.removeClass("is-active");
        $(targetSelector).addClass("is-active");
        queueSyncPanelContentsScrollState();
    });
    // *****************************************************
    // 스크롤 기능
    // *****************************************************
    let panelContentsArea = $(".panel-contentswrap");
    let panelContents = $(".panel-contents");

    function syncPanelContentsScrollState() {
        panelContentsArea = $(".panel-contentswrap");
        panelContents = $(".panel-contents");

        panelContentsArea.each(function () {
            const $area = $(this);
            const $contents = $area.children(".panel-contents").first();
            if (!$contents.length || !$contents.is(":visible")) {
                $area.removeClass("has-scroll");
                $contents.removeClass("has-scroll");
                return;
            }

            const el = $contents.get(0);
            const hasScroll = el.scrollHeight > el.clientHeight + 1;
            $area.toggleClass("has-scroll", hasScroll);
            $contents.toggleClass("has-scroll", hasScroll);
        });
    }

    function queueSyncPanelContentsScrollState() {
        requestAnimationFrame(function () {
            syncPanelContentsScrollState();
            setTimeout(syncPanelContentsScrollState, 40);
        });
    }

    syncPanelContentsScrollState();
    $(window).on("resize", queueSyncPanelContentsScrollState);

    // *****************************************************
    // datepicker 커스텀
    // *****************************************************

    // datepicker 기본 설정/정렬/에러 동기화
    function getDatePickerOpts($el) {
        const format = $el.data("format") || $el.closest("[data-format]").data("format") || "yyyy-mm-dd";
        const opts = { language: "ko", autoClose: true, dateFormat: format, position: "bottom center" };

        if (format === "yyyy-mm") {
            opts.view = "months";
            opts.minView = "months";
        } else if (format === "yyyy") {
            opts.view = "years";
            opts.minView = "years";
        }
        return opts;
    }

    function alignDatePickerToForm(datepicker, side) {
        const $form = $(datepicker.el).closest(".datepicker-form");
        if (!$form.length) return;

        const formOffset = $form.offset();
        const pickerWidth = datepicker.$datepicker.outerWidth();
        const left = side === "right" ? formOffset.left + $form.outerWidth() - pickerWidth : formOffset.left;

        datepicker.$datepicker.css({ left });
    }

    function syncDatePickerError(datepicker) {
        const hasError = $(datepicker.el).closest(".datepicker-form").hasClass("outline-error");
        datepicker.$datepicker.toggleClass("outline-error", hasError);
    }
    function setPickerFormActive(datepicker, isActive) {
        const $form = $(datepicker.el).closest(".datepicker-form");
        if (!$form.length) return;
        if (isActive) {
            $(".datepicker-form.active").not($form).removeClass("active");
            $form.addClass("active");
            return;
        }
        $form.removeClass("active");
    }

    // datepicker 범위/단일 초기화
    const $rangePic = $(".rangepicker").not(".rangeTimepicker");
    $rangePic.each(function () {
        const $wrap = $(this);
        const opts = getDatePickerOpts($wrap);

        const $start = $wrap.find(".range-start").not(".timepicker").not("[data-time-ui]");
        const $end = $wrap.find(".range-end").not(".timepicker").not("[data-time-ui]");
        if (!$start.length || !$end.length) return;

        $start.datepicker({
            ...opts,
            position: "bottom left",
            onShow: function (datepicker) {
                syncDatePickerError(datepicker);
                alignDatePickerToForm(datepicker, "left");
                setPickerFormActive(datepicker, true);
            },
            onHide: function (datepicker) {
                setPickerFormActive(datepicker, false);
            },
            onSelect: function (_formattedDate, date) {
                const selectedDate = Array.isArray(date) ? date[0] : date;
                if (!selectedDate) return;
                $end.data("datepicker").update({ minDate: selectedDate });
                syncMixedRangeTime($wrap);
            },
        });

        $end.datepicker({
            ...opts,
            position: "bottom right",
            onShow: function (datepicker) {
                syncDatePickerError(datepicker);
                alignDatePickerToForm(datepicker, "right");
                setPickerFormActive(datepicker, true);
            },
            onHide: function (datepicker) {
                setPickerFormActive(datepicker, false);
            },
            onSelect: function (_formattedDate, date) {
                const selectedDate = Array.isArray(date) ? date[0] : date;
                if (!selectedDate) return;
                $start.data("datepicker").update({ maxDate: selectedDate });
                syncMixedRangeTime($wrap);
            },
        });
        const isActive = $wrap.hasClass("active") || $start.hasClass("active");
        if (isActive) {
            const dp = $start.data("datepicker");
            if (dp) dp.show();
        }
    });

    const $single = $(".singlepicker");
    $single.each(function () {
        const $el = $(this);
        $el.datepicker({
            ...getDatePickerOpts($el),
            onShow: function (datepicker) {
                syncDatePickerError(datepicker);
                setPickerFormActive(datepicker, true);
            },
            onHide: function (datepicker) {
                setPickerFormActive(datepicker, false);
            },
        });
        if ($el.hasClass("active")) {
            const dp = $el.data("datepicker");
            if (dp) dp.show();
        }
    });

    const pickerSelector = ".rangepicker:not(.rangeTimepicker) .range-start:not(.timepicker):not([data-time-ui]), .rangepicker:not(.rangeTimepicker) .range-end:not(.timepicker):not([data-time-ui]), .singlepicker";
    function getDatePickerInputFromForm($form) {
        if (!$form || !$form.length) return $();

        const $direct = $form.find(".singlepicker, .range-start, .range-end").not(".timepicker").not("[data-time-ui]").first();
        if ($direct.length) return $direct;

        const $rangeWrap = $form.closest(".rangepicker:not(.rangeTimepicker)");
        if (!$rangeWrap.length) return $();
        return $rangeWrap.find(".range-start, .range-end").not(".timepicker").not("[data-time-ui]").first();
    }
    const hideAllPickers = (exceptEl) => {
        $(pickerSelector).each(function () {
            if (exceptEl && this === exceptEl) return;
            const dp = $(this).data("datepicker");
            if (dp) {
                dp.hide();
                $(this).closest(".datepicker-form").removeClass("active");
            }
        });
    };

    // datepicker 닫힘/버튼 처리
    $(document)
        .off("mousedown.datepicker-close")
        .on("mousedown.datepicker-close", (event) => {
            const $target = $(event.target);
            if ($target.closest(".datepicker").length) return;

            const $form = $target.closest(".datepicker-form");
            if ($form.length) {
                const $input = getDatePickerInputFromForm($form);
                if ($input.length) {
                    hideAllPickers($input.get(0));
                    const dp = $input.data("datepicker");
                    if (dp && !$input.is(":focus")) {
                        dp.show();
                    }
                } else {
                    hideAllPickers();
                }
                return;
            }

            hideAllPickers();
        });

    $(document)
        .off("click.datepicker-button")
        .on("click.datepicker-button", ".calicobtn", (event) => {
            event.preventDefault();
            const $form = $(event.currentTarget).closest(".datepicker-form");
            const $input = getDatePickerInputFromForm($form);
            if (!$input.length) return;

            hideAllPickers($input.get(0));
            const dp = $input.data("datepicker");
            if (dp) {
                dp.show();
                setPickerFormActive(dp, true);
                $input.trigger("focus");
            }
        });
    // *****************************************************
    // timepicker 커스텀
    // *****************************************************

    // timepicker 포맷/옵션
    function normalizeTimeFormat(rawFormat) {
        if (!rawFormat) return "hh:ii";

        let normalized = String(rawFormat).trim().toLowerCase();
        normalized = normalized.replace(/mm/g, "ii");
        normalized = normalized.replace(/[:\-]?ss/g, "");
        normalized = normalized.replace(/[-:]{2,}/g, (match) => match.slice(0, 1));
        normalized = normalized.replace(/[-:]$/, "");

        return normalized || "hh:ii";
    }

    function getTimePickerOpts($el) {
        const rawFormat = $el.data("format") || $el.closest("[data-format]").data("format") || "hh:ii";
        const format = normalizeTimeFormat(rawFormat);
        const opts = {
            language: "ko",
            autoClose: true,
            timepicker: true,
            onlyTimepicker: true,
            timeFormat: format,
            position: "bottom center",
            hoursStep: 1,
            minutesStep: 10,
            minMinutes: 0,
            maxMinutes: 50,
        };

        if (/ii/.test(format)) {
            opts.view = "minutes";
            opts.minView = "minutes";
        } else if (/hh/.test(format)) {
            opts.view = "hours";
            opts.minView = "hours";
        }
        return opts;
    }

    // timepicker 스피너/선택 처리
    function wantsTimeSpinner($el) {
        if ($el.data("timeUi") === "spinner") return true;
        const $wrap = $el.closest("[data-time-ui]");
        return $wrap.length && $wrap.data("timeUi") === "spinner";
    }

    function initTimeSpinner(datepicker, $el) {
        if (!datepicker || !datepicker.timepicker) return;
        if (!wantsTimeSpinner($el)) return;

        const $dp = datepicker.$datepicker;
        if (!$dp || !$dp.length) return;
        if ($dp.data("timeSpinnerInit")) return;

        const $current = $dp.find(".datepicker--time-current");
        const $hours = $current.find(".datepicker--time-current-hours");
        const $minutes = $current.find(".datepicker--time-current-minutes");
        if (!$current.length || !$hours.length || !$minutes.length) return;

        $dp.data("timeSpinnerInit", true);
        $dp.data("datepicker", datepicker);
        $dp.addClass("-time-spinner-");

        const makeSpinner = (unit, $value) => {
            if ($value.closest(".datepicker--time-spinner").length) return;
            const $wrap = $('<div class="datepicker--time-spinner" data-unit="' + unit + '"></div>');
            const $up = $('<button type="button" class="datepicker--time-spinner-btn -up-" data-unit="' + unit + '" data-dir="up" aria-label="Increase ' + unit + '"></button>');
            const $down = $('<button type="button" class="datepicker--time-spinner-btn -down-" data-unit="' + unit + '" data-dir="down" aria-label="Decrease ' + unit + '"></button>');

            $value.wrap($wrap);
            $value.before($up);
            $value.after($down);
        };

        makeSpinner("hours", $hours);
        makeSpinner("minutes", $minutes);
        $current.addClass("-spinner-");
    }

    function bindTimeSelection($input) {
        if (!$input || !$input.length) return;
        const dp = $input.data("datepicker");
        if (!dp || !dp.$datepicker || !dp.timepicker) return;

        const $dp = dp.$datepicker;
        if ($dp.data("timeSelectionBound")) return;

        const $ranges = dp.timepicker.$ranges;
        if (!$ranges || !$ranges.length) return;

        $dp.data("timeSelectionBound", true);
        $ranges.on("input.timepicker-selected change.timepicker-selected", function (event) {
            const name = $(event.target).attr("name");
            if (!name) return;
            const $current = $dp.find(".datepicker--time-current");
            if (!$current.length) return;
            $current.find(".datepicker--time-current-" + name).addClass("-selected-");
        });
    }

    function adjustSpinnerValue(dp, unit, direction) {
        if (!dp || !dp.timepicker) return;
        const $range = unit === "hours" ? dp.timepicker.$hours : dp.timepicker.$minutes;
        if (!$range || !$range.length) return;

        const tp = dp.timepicker;
        const step = unit === "hours" ? Number(tp.opts.hoursStep) || 1 : Number(tp.opts.minutesStep) || 1;
        let value = Number(unit === "hours" ? tp.hours : tp.minutes);
        let min = Number(unit === "hours" ? tp.minHours : tp.minMinutes);
        let max = Number(unit === "hours" ? tp.maxHours : tp.maxMinutes);

        if (Number.isNaN(value)) value = Number.isNaN(min) ? 0 : min;
        if (Number.isNaN(min)) min = unit === "hours" ? 0 : 0;
        if (Number.isNaN(max)) max = unit === "hours" ? 23 : 50;

        let next = 0;
        if (unit === "minutes") {
            const remainder = (value - min) % step;
            if (direction === "up") {
                next = remainder === 0 ? value + step : value + (step - remainder);
            } else {
                next = remainder === 0 ? value - step : value - remainder;
            }

            const $hours = tp.$hours;
            if ($hours && $hours.length) {
                let hoursValue = Number(tp.hours);
                let hoursMin = Number(tp.minHours);
                let hoursMax = Number(tp.maxHours);
                const hoursStep = tp.opts.hoursStep || 1;

                if (Number.isNaN(hoursMin)) hoursMin = 0;
                if (Number.isNaN(hoursMax)) hoursMax = 23;

                if (next > max) {
                    if (!Number.isNaN(hoursValue) && hoursValue < hoursMax) {
                        hoursValue = Math.min(hoursMax, hoursValue + hoursStep);
                        $hours.val(hoursValue).trigger("input");
                        next = min;
                    } else {
                        hoursValue = hoursMin;
                        $hours.val(hoursValue).trigger("input");
                        next = min;
                    }
                } else if (next < min) {
                    if (!Number.isNaN(hoursValue) && hoursValue > hoursMin) {
                        hoursValue = Math.max(hoursMin, hoursValue - hoursStep);
                        $hours.val(hoursValue).trigger("input");
                        next = max;
                    } else {
                        hoursValue = hoursMax;
                        $hours.val(hoursValue).trigger("input");
                        next = max;
                    }
                }
            }
        } else {
            const delta = direction === "up" ? step : -step;
            next = value + delta;
        }
        if (next > max) next = max;
        if (next < min) next = min;
        if (next === value) return;

        $range.val(next).trigger("input");
    }

    // timepicker 정렬/에러/포지션
    function alignTimePickerToForm(datepicker, side) {
        const $form = $(datepicker.el).closest(".datepicker-form");
        if (!$form.length) return;

        const formOffset = $form.offset();
        const pickerWidth = datepicker.$datepicker.outerWidth();
        const left = side === "right" ? formOffset.left + $form.outerWidth() - pickerWidth : formOffset.left;

        datepicker.$datepicker.css({ left });
    }

    function syncTimePickerError(datepicker) {
        const hasError = $(datepicker.el).closest(".datepicker-form").hasClass("outline-error");
        datepicker.$datepicker.toggleClass("outline-error", hasError);
    }

    function getTimePickerSide($el) {
        const $wrap = $el.closest(".rangepicker");
        if (!$wrap.length || $wrap.hasClass("rangeTimepicker")) return "";
        if ($el.hasClass("range-start")) return "left";
        if ($el.hasClass("range-end")) return "right";
        return "";
    }

    // timepicker 범위 초기화
    const $rangeTimePic = $(".rangeTimepicker");
    $rangeTimePic.each(function () {
        const $wrap = $(this);
        const opts = getTimePickerOpts($wrap);

        const $start = $wrap.find(".range-start");
        const $end = $wrap.find(".range-end");
        if (!$start.length || !$end.length) return;

        $start.datepicker({
            ...opts,
            position: "bottom left",
            onShow: function (datepicker) {
                syncTimePickerError(datepicker);
                alignTimePickerToForm(datepicker, "left");
                initTimeSpinner(datepicker, $start);
                setPickerFormActive(datepicker, true);
            },
            onHide: function (datepicker) {
                setPickerFormActive(datepicker, false);
            },
        });

        $end.datepicker({
            ...opts,
            position: "bottom right",
            onShow: function (datepicker) {
                syncTimePickerError(datepicker);
                alignTimePickerToForm(datepicker, "right");
                initTimeSpinner(datepicker, $end);
                setPickerFormActive(datepicker, true);
            },
            onHide: function (datepicker) {
                setPickerFormActive(datepicker, false);
            },
        });
        bindTimeSelection($start);
        bindTimeSelection($end);
        const isActive = $wrap.hasClass("active") || $start.hasClass("active");
        if (isActive) {
            const dp = $start.data("datepicker");
            if (dp) dp.show();
        }
    });

    // timepicker 단일 초기화
    const $time = $(".timepicker, [data-time-ui]").filter(function () {
        return !$(this).closest(".rangeTimepicker").length;
    });
    $time.each(function () {
        const $el = $(this);
        const side = getTimePickerSide($el);
        const timeOpts = getTimePickerOpts($el);
        if (side) {
            timeOpts.position = `bottom ${side}`;
        }

        $el.datepicker({
            ...timeOpts,
            onShow: function (datepicker) {
                syncTimePickerError(datepicker);
                if (side) {
                    alignTimePickerToForm(datepicker, side);
                }
                initTimeSpinner(datepicker, $el);
                setPickerFormActive(datepicker, true);
            },
            onHide: function (datepicker) {
                setPickerFormActive(datepicker, false);
            },
        });
        bindTimeSelection($el);
        if ($el.hasClass("active")) {
            const dp = $el.data("datepicker");
            if (dp) dp.show();
        }

        const $wrap = $el.closest(".rangepicker");
        if ($wrap.length) {
            initMixedRangeTimeSync($wrap);
        }
    });

    const timeSelector = ".rangeTimepicker .range-start, .rangeTimepicker .range-end, .timepicker, [data-time-ui]";
    function getTimePickerInputFromForm($form) {
        if (!$form || !$form.length) return $();

        const $rangeWrap = $form.closest(".rangeTimepicker");
        if ($rangeWrap.length) {
            return $form.find(".range-start, .range-end").first();
        }

        return $form.find(".timepicker, [data-time-ui]").first();
    }
    const hideTimePickers = (exceptEl) => {
        $(timeSelector).each(function () {
            if (exceptEl && this === exceptEl) return;
            const dp = $(this).data("datepicker");
            if (dp) {
                dp.hide();
                $(this).closest(".datepicker-form").removeClass("active");
            }
        });
    };

    // timepicker 닫힘/버튼/스피너 처리
    $(document)
        .off("mousedown.timepicker-close")
        .on("mousedown.timepicker-close", (event) => {
            const $target = $(event.target);
            if ($target.closest(".datepicker").length) return;

            const $form = $target.closest(".datepicker-form");
            if ($form.length) {
                const $input = getTimePickerInputFromForm($form);
                if ($input.length) {
                    hideTimePickers($input.get(0));
                    const dp = $input.data("datepicker");
                    if (dp && !$input.is(":focus")) {
                        dp.show();
                    }
                } else {
                    hideTimePickers();
                }
                return;
            }

            hideTimePickers();
        });

    $(document)
        .off("click.timepicker-button")
        .on("click.timepicker-button", ".timeicobtn", (event) => {
            event.preventDefault();
            const $form = $(event.currentTarget).closest(".datepicker-form");
            const $input = getTimePickerInputFromForm($form);
            if (!$input.length) return;

            hideTimePickers($input.get(0));
            const dp = $input.data("datepicker");
            if (dp) {
                dp.show();
                setPickerFormActive(dp, true);
                $input.trigger("focus");
            }
        });

    $(document)
        .off("click.timepicker-spinner")
        .on("click.timepicker-spinner", ".datepicker.-time-spinner- .datepicker--time-spinner-btn", (event) => {
            event.preventDefault();
            event.stopPropagation();

            const $btn = $(event.currentTarget);
            const $dp = $btn.closest(".datepicker");
            const dp = $dp.data("datepicker");
            if (!dp) return;

            adjustSpinnerValue(dp, $btn.data("unit"), $btn.data("dir"));
        });

    // *****************************************************
    // 날짜+시간 혼합
    // *****************************************************

    function getMixedRangeInputs($wrap) {
        if (!$wrap || !$wrap.length) return null;

        const $startDate = $wrap.find(".range-start").not(".timepicker").not("[data-time-ui]").first();
        const $endDate = $wrap.find(".range-end").not(".timepicker").not("[data-time-ui]").first();
        const $startTime = $wrap.find(".range-start.timepicker").first();
        const $endTime = $wrap.find(".range-end.timepicker").first();

        if (!$startDate.length || !$endDate.length || !$startTime.length || !$endTime.length) return null;

        return { $startDate, $endDate, $startTime, $endTime };
    }

    function getPickerDate($input) {
        if (!$input || !$input.length) return null;
        const dp = $input.data("datepicker");
        const selected = dp && dp.selectedDates && dp.selectedDates[0];
        if (selected instanceof Date && !Number.isNaN(selected.getTime())) return selected;

        const raw = String($input.val() || "").trim();
        if (!raw) return null;

        const parsed = new Date(raw);
        if (Number.isNaN(parsed.getTime())) return null;
        return parsed;
    }

    function getPickerTime($input) {
        if (!$input || !$input.length) return null;

        const raw = String($input.val() || "").trim();
        const match = raw.match(/^(\d{1,2}):(\d{2})/);
        if (match) {
            const hours = Number(match[1]);
            const minutes = Number(match[2]);
            if (!Number.isNaN(hours) && !Number.isNaN(minutes)) {
                return { hours, minutes };
            }
        }

        const dp = $input.data("datepicker");
        if (dp && dp.timepicker) {
            const hours = Number(dp.timepicker.hours);
            const minutes = Number(dp.timepicker.minutes);
            if (!Number.isNaN(hours) && !Number.isNaN(minutes)) {
                return { hours, minutes };
            }
        }

        return null;
    }

    // 혼합: 동일 날짜 판단/시간 반영
    function isSameDay(left, right) {
        return left.getFullYear() === right.getFullYear() && left.getMonth() === right.getMonth() && left.getDate() === right.getDate();
    }
    function setTimeValue($input, time) {
        if (!$input || !$input.length) return;
        const dp = $input.data("datepicker");
        if (!dp) return;

        const base = dp.lastSelectedDate || dp.date || new Date();
        const next = new Date(base.getTime());
        next.setHours(time.hours);
        next.setMinutes(time.minutes);
        next.setSeconds(0);
        next.setMilliseconds(0);

        dp.selectDate(next);
    }

    // 혼합: 시간 동기화/바인딩
    function syncMixedRangeTime($wrap, meta) {
        const inputs = getMixedRangeInputs($wrap);
        if (!inputs) return;

        const startDate = getPickerDate(inputs.$startDate);
        const endDate = getPickerDate(inputs.$endDate);
        if (!startDate || !endDate || !isSameDay(startDate, endDate)) return;

        let startTime = getPickerTime(inputs.$startTime);
        let endTime = getPickerTime(inputs.$endTime);
        if (meta && meta.source && meta.time) {
            if (meta.source.is(inputs.$startTime)) {
                startTime = meta.time;
            } else if (meta.source.is(inputs.$endTime)) {
                endTime = meta.time;
            }
        }
        if (!startTime || !endTime) return;

        const startTotal = startTime.hours * 60 + startTime.minutes;
        const endTotal = endTime.hours * 60 + endTime.minutes;
        if (endTotal >= startTotal) return;

        if ($wrap.data("mixedTimeSyncing")) return;
        $wrap.data("mixedTimeSyncing", true);
        setTimeValue(inputs.$endTime, startTime);
        $wrap.data("mixedTimeSyncing", false);
    }

    function initMixedRangeTimeSync($wrap) {
        if (!$wrap || !$wrap.length) return;
        if ($wrap.data("mixedTimeBound")) return;

        const inputs = getMixedRangeInputs($wrap);
        if (!inputs) return;

        const sync = (event, hours, minutes) => {
            const $source = event && event.target ? $(event.target) : null;
            const parsedHours = Number(hours);
            const parsedMinutes = Number(minutes);
            const time = Number.isFinite(parsedHours) && Number.isFinite(parsedMinutes) ? { hours: parsedHours, minutes: parsedMinutes } : null;

            if ($source && time) {
                setTimeValue($source, time);
                syncMixedRangeTime($wrap, { source: $source, time });
            } else {
                syncMixedRangeTime($wrap);
            }
        };

        inputs.$startDate.on("change.mixed-range", sync);
        inputs.$endDate.on("change.mixed-range", sync);
        inputs.$startTime.on("timeChange.mixed-range change.mixed-range input.mixed-range", sync);
        inputs.$endTime.on("timeChange.mixed-range change.mixed-range input.mixed-range", sync);

        $wrap.data("mixedTimeBound", true);
        sync();
    }
});
