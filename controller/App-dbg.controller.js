sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/m/MessageToast"
], (Controller, JSONModel, MessageToast) => {
	"use strict";

	return Controller.extend("ui5.html.sample.controller.App", {

		onInit() {
			// One-way "model to view" data for the Act 2 binding demos.
			this.getView().setModel(new JSONModel({
				user: {
					name: "Peter Müssig",
					role: "Chief Architect",
					initials: "PM",
					unread: 3,
					total: 12
				},
				stats: {
					lines: 12840,
					commits: 128,
					reviews: 47
				},
				// bound into a "children" aggregation (one HTML template per item)
				features: [
					{ icon: "🧩", title: "Flexbox", text: "One-dimensional rows and columns that just flow.", url: "https://developer.mozilla.org/docs/Web/CSS/CSS_flexible_box_layout" },
					{ icon: "🍱", title: "CSS Grid", text: "Two-dimensional layouts with named template areas.", url: "https://developer.mozilla.org/docs/Web/CSS/CSS_grid_layout" },
					{ icon: "🎞️", title: "Scroll Snap", text: "Slide-by-slide scrolling with zero JavaScript.", url: "https://developer.mozilla.org/docs/Web/CSS/CSS_scroll_snap" },
					{ icon: "✨", title: "Backdrop Filter", text: "Frosted-glass blur applied to any element.", url: "https://developer.mozilla.org/docs/Web/CSS/backdrop-filter" }
				],
				// bound into a native HTML list via the "children" aggregation;
				// the input and delete buttons mutate this array one-way.
				todos: [
					{ text: "Try native HTML in an XMLView" },
					{ text: "Add tasks with the input above" },
					{ text: "Delete me with the button on the right" }
				]
			}));
		},

		onPress() {
			MessageToast.show("Hello from UI5!");
		},

		/**
		 * Adds a to-do when the user presses Enter in the sap.m.Input.
		 * Writes to the model with a fresh array reference so the bound
		 * HTML list re-renders, then clears the input.
		 */
		onAddTodo(oEvent) {
			const oInput = oEvent.getSource();
			const sText = (oEvent.getParameter("value") || "").trim();
			if (!sText) {
				return;
			}
			const oModel = this.getView().getModel();
			oModel.setProperty("/todos", oModel.getProperty("/todos").concat({ text: sText }));
			oInput.setValue("");
		},

		/**
		 * Removes the to-do whose delete button was pressed, using the
		 * button's binding context to find its index in the array.
		 * Plays a leave animation on the row first, then mutates the model.
		 */
		onDeleteTodo(oEvent) {
			const oButton = oEvent.getSource();
			const oContext = oButton.getBindingContext();
			const iIndex = parseInt(oContext.getPath().split("/").pop(), 10);
			const oModel = this.getView().getModel();

			const fnRemove = () => {
				const aTodos = oModel.getProperty("/todos").slice();
				aTodos.splice(iIndex, 1);
				oModel.setProperty("/todos", aTodos);
			};

			// The row is the button's parent sap.html <div>.
			const oRowDom = oButton.getParent() && oButton.getParent().getDomRef();
			if (oRowDom) {
				oRowDom.classList.add("todo__item--leaving");
				oRowDom.addEventListener("animationend", fnRemove, { once: true });
			} else {
				fnRemove();
			}
		},

		/**
		 * Mutates the model so every binding updates live — the whole point of
		 * one-way "model to view" binding.
		 */
		onShuffle() {
			const oModel = this.getView().getModel();
			const oData = oModel.getData();

			oData.user.unread = Math.floor(Math.random() * (oData.user.total + 1));
			oData.stats.lines = 1000 + Math.floor(Math.random() * 40000);
			oData.stats.commits = Math.floor(Math.random() * 400);
			oData.stats.reviews = Math.floor(Math.random() * 120);

			oModel.refresh(true);
		},

		/**
		 * Formats a raw number into a compact "12.8k" style string.
		 * Demonstrates a classic UI5 formatter in an inline-text binding.
		 */
		formatK(vValue) {
			const iValue = Number(vValue) || 0;
			return iValue >= 1000
				? (iValue / 1000).toFixed(1).replace(/\.0$/, "") + "k"
				: String(iValue);
		},

		onAfterRendering() {
			this._setupScrollSpy();
			this._wireAgendaNav();
		},

		onExit() {
			this._teardownScrollSpy();
			if (this._oNavRoot && this._fnNavClick) {
				this._oNavRoot.removeEventListener("click", this._fnNavClick);
			}
		},

		/**
		 * Lets the Agenda slide jump to a section: each agenda item carries a
		 * data-target, each destination slide a matching data-anchor. A single
		 * delegated click listener scrolls the target into view (smooth + snap).
		 */
		_wireAgendaNav() {
			const oRoot = this.getView() && this.getView().getDomRef();
			if (!oRoot) {
				return;
			}

			// Re-attach cleanly on re-render.
			if (this._oNavRoot && this._fnNavClick) {
				this._oNavRoot.removeEventListener("click", this._fnNavClick);
			}

			this._fnNavClick = (oEvent) => {
				const oItem = oEvent.target.closest("[data-target]");
				if (!oItem || !oRoot.contains(oItem)) {
					return;
				}
				const sTarget = oItem.getAttribute("data-target");
				const oSlide = oRoot.querySelector('[data-anchor="' + sTarget + '"]');
				if (oSlide) {
					oSlide.scrollIntoView({ behavior: "smooth", block: "start" });
				}
			};

			this._oNavRoot = oRoot;
			oRoot.addEventListener("click", this._fnNavClick);
		},

		/**
		 * Highlights the rail dot of whichever slide is currently in view.
		 * The ".deck" element is the scroll container, so we use it as the
		 * IntersectionObserver root and watch each ".slide".
		 */
		_setupScrollSpy() {
			const oRoot = this.getView() && this.getView().getDomRef();
			if (!oRoot) {
				return;
			}

			const oDeck = oRoot.querySelector(".deck");
			const aSlides = Array.from(oRoot.querySelectorAll(".slide"));
			const aDots = Array.from(oRoot.querySelectorAll(".rail__dot"));
			if (!oDeck || !aSlides.length || !aDots.length) {
				return;
			}

			// Guard against duplicate observers on re-render.
			this._teardownScrollSpy();

			const fnSetActive = (iIndex) => {
				aDots.forEach((oDot, i) => {
					oDot.classList.toggle("rail__dot--active", i === iIndex);
				});
			};

			this._oScrollSpy = new window.IntersectionObserver((aEntries) => {
				aEntries.forEach((oEntry) => {
					if (oEntry.isIntersecting) {
						const iIndex = aSlides.indexOf(oEntry.target);
						if (iIndex > -1) {
							fnSetActive(iIndex);
						}
					}
				});
			}, {
				root: oDeck,
				threshold: 0.6
			});

			aSlides.forEach((oSlide) => this._oScrollSpy.observe(oSlide));
		},

		_teardownScrollSpy() {
			if (this._oScrollSpy) {
				this._oScrollSpy.disconnect();
				this._oScrollSpy = null;
			}
		}
	});
});
