/* HATOOMI — shared/lab-tool-options.js
 * عقد خيارات الأدوات الموحّد لمختبرات التصميم السبعة (100 أداة).
 * Generated from the live lab pages (build 1.6.9.77) — do not hand-edit the data;
 * edit results/labs/build_contract.py and rebuild.
 *
 * كل خيار هنا مربوط بخاصية حقيقية يقرأها معالج الأداة في المختبر (effect.property).
 * Types: range | color | select | toggle.  Priority: P0 | P1 | P2.
 * API:  HatoomiLabToolOptions.tool(lab, id) · .labs() · .tools(lab) · .defaults(lab, id)
 */
(function (global) {
  'use strict';
  var CONTRACT = {
  "id": "hatoomi-lab-tool-options",
  "schemaVersion": 1,
  "contractVersion": "1.0.0",
  "build": "1.6.9.78",
  "labs": {
    "design": {
      "title": "مختبر التصميم",
      "file": "design-lab.html",
      "toolCount": 26
    },
    "images": {
      "title": "محرر الصور",
      "file": "design-lab-images.html",
      "toolCount": 29
    },
    "layout": {
      "title": "التخطيط",
      "file": "design-lab-layout.html",
      "toolCount": 7
    },
    "motion": {
      "title": "الموشن",
      "file": "design-lab-motion.html",
      "toolCount": 6
    },
    "vector": {
      "title": "المتجهات",
      "file": "design-lab-vector.html",
      "toolCount": 19
    },
    "video": {
      "title": "الفيديو",
      "file": "design-lab-video.html",
      "toolCount": 7
    },
    "3d": {
      "title": "ثلاثي الأبعاد",
      "file": "design-lab-3d.html",
      "toolCount": 6
    }
  },
  "tools": {
    "design/select": {
      "id": "select",
      "lab": "design",
      "labelAr": "تحديد",
      "type": "tool",
      "category": "canvas",
      "options": [
        {
          "id": "smartGuides",
          "labelAr": "محاذاة ذكية",
          "type": "toggle",
          "default": true,
          "appliesTo": "canvas",
          "effect": {
            "property": "prefs.smart"
          },
          "priority": "P1"
        },
        {
          "id": "grid",
          "labelAr": "الشبكة",
          "type": "toggle",
          "default": false,
          "appliesTo": "canvas",
          "effect": {
            "property": "prefs.grid"
          },
          "priority": "P2"
        },
        {
          "id": "rulers",
          "labelAr": "المساطر",
          "type": "toggle",
          "default": true,
          "appliesTo": "canvas",
          "effect": {
            "property": "prefs.rulers"
          },
          "priority": "P2"
        },
        {
          "id": "alignToPage",
          "labelAr": "المحاذاة إلى اللوحة",
          "type": "toggle",
          "default": false,
          "appliesTo": "transform",
          "effect": {
            "property": "pro.toPage"
          },
          "priority": "P2"
        }
      ]
    },
    "design/direct": {
      "id": "direct",
      "lab": "design",
      "labelAr": "تحديد مباشر",
      "type": "tool",
      "category": "canvas",
      "options": [
        {
          "id": "smartGuides",
          "labelAr": "محاذاة ذكية",
          "type": "toggle",
          "default": true,
          "appliesTo": "canvas",
          "effect": {
            "property": "prefs.smart"
          },
          "priority": "P1"
        },
        {
          "id": "grid",
          "labelAr": "الشبكة",
          "type": "toggle",
          "default": false,
          "appliesTo": "canvas",
          "effect": {
            "property": "prefs.grid"
          },
          "priority": "P2"
        }
      ]
    },
    "design/rect": {
      "id": "rect",
      "lab": "design",
      "labelAr": "مستطيل",
      "type": "tool",
      "category": "style",
      "options": [
        {
          "id": "fill",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#d9b665",
          "appliesTo": "style",
          "effect": {
            "property": "pro.fill"
          },
          "priority": "P0"
        },
        {
          "id": "stroke",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#15241e",
          "appliesTo": "style",
          "effect": {
            "property": "pro.stroke"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 500,
          "step": 1,
          "default": 0,
          "appliesTo": "stroke",
          "effect": {
            "property": "pro.sw",
            "unit": "px"
          },
          "priority": "P0"
        }
      ]
    },
    "design/ellipse": {
      "id": "ellipse",
      "lab": "design",
      "labelAr": "قطع ناقص",
      "type": "tool",
      "category": "style",
      "options": [
        {
          "id": "fill",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#d9b665",
          "appliesTo": "style",
          "effect": {
            "property": "pro.fill"
          },
          "priority": "P0"
        },
        {
          "id": "stroke",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#15241e",
          "appliesTo": "style",
          "effect": {
            "property": "pro.stroke"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 500,
          "step": 1,
          "default": 0,
          "appliesTo": "stroke",
          "effect": {
            "property": "pro.sw",
            "unit": "px"
          },
          "priority": "P0"
        }
      ]
    },
    "design/poly": {
      "id": "poly",
      "lab": "design",
      "labelAr": "مضلع",
      "type": "tool",
      "category": "style",
      "options": [
        {
          "id": "fill",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#d9b665",
          "appliesTo": "style",
          "effect": {
            "property": "pro.fill"
          },
          "priority": "P0"
        },
        {
          "id": "stroke",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#15241e",
          "appliesTo": "style",
          "effect": {
            "property": "pro.stroke"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 500,
          "step": 1,
          "default": 0,
          "appliesTo": "stroke",
          "effect": {
            "property": "pro.sw",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "sides",
          "labelAr": "العدد",
          "type": "range",
          "min": 3,
          "max": 100,
          "step": 1,
          "default": 5,
          "appliesTo": "shape",
          "effect": {
            "property": "pro.n"
          },
          "priority": "P0"
        },
        {
          "id": "cornerRadius",
          "labelAr": "تدوير الأركان",
          "type": "range",
          "min": 0,
          "max": 1000,
          "step": 1,
          "default": 0,
          "appliesTo": "shape",
          "effect": {
            "property": "pro.r",
            "unit": "px"
          },
          "priority": "P1"
        }
      ]
    },
    "design/star": {
      "id": "star",
      "lab": "design",
      "labelAr": "نجمة",
      "type": "tool",
      "category": "style",
      "options": [
        {
          "id": "fill",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#d9b665",
          "appliesTo": "style",
          "effect": {
            "property": "pro.fill"
          },
          "priority": "P0"
        },
        {
          "id": "stroke",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#15241e",
          "appliesTo": "style",
          "effect": {
            "property": "pro.stroke"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 500,
          "step": 1,
          "default": 0,
          "appliesTo": "stroke",
          "effect": {
            "property": "pro.sw",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "sides",
          "labelAr": "العدد",
          "type": "range",
          "min": 3,
          "max": 100,
          "step": 1,
          "default": 5,
          "appliesTo": "shape",
          "effect": {
            "property": "pro.n"
          },
          "priority": "P0"
        },
        {
          "id": "innerDepth",
          "labelAr": "العمق",
          "type": "range",
          "min": 5,
          "max": 98,
          "step": 1,
          "default": 50,
          "appliesTo": "shape",
          "effect": {
            "property": "pro.k",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "cornerRadius",
          "labelAr": "تدوير الأركان",
          "type": "range",
          "min": 0,
          "max": 1000,
          "step": 1,
          "default": 0,
          "appliesTo": "shape",
          "effect": {
            "property": "pro.r",
            "unit": "px"
          },
          "priority": "P1"
        }
      ]
    },
    "design/shape": {
      "id": "shape",
      "lab": "design",
      "labelAr": "أشكال جاهزة",
      "type": "tool",
      "category": "style",
      "options": [
        {
          "id": "fill",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#d9b665",
          "appliesTo": "style",
          "effect": {
            "property": "pro.fill"
          },
          "priority": "P0"
        },
        {
          "id": "stroke",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#15241e",
          "appliesTo": "style",
          "effect": {
            "property": "pro.stroke"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 500,
          "step": 1,
          "default": 0,
          "appliesTo": "stroke",
          "effect": {
            "property": "pro.sw",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "shape",
          "labelAr": "الشكل",
          "type": "select",
          "default": "heart",
          "options": [
            {
              "value": "poly",
              "labelAr": "مضلع"
            },
            {
              "value": "star",
              "labelAr": "نجمة"
            },
            {
              "value": "heart",
              "labelAr": "قلب"
            },
            {
              "value": "arrow",
              "labelAr": "سهم عريض"
            },
            {
              "value": "bubble",
              "labelAr": "فقاعة كلام"
            },
            {
              "value": "cross",
              "labelAr": "زائد"
            },
            {
              "value": "ring",
              "labelAr": "حلقة"
            },
            {
              "value": "gear",
              "labelAr": "ترس"
            },
            {
              "value": "burst",
              "labelAr": "وميض"
            },
            {
              "value": "drop",
              "labelAr": "قطرة"
            },
            {
              "value": "moon",
              "labelAr": "هلال"
            },
            {
              "value": "tag",
              "labelAr": "بطاقة"
            },
            {
              "value": "spiral",
              "labelAr": "حلزون"
            }
          ],
          "appliesTo": "shape",
          "effect": {
            "property": "pro.shape"
          },
          "priority": "P0"
        },
        {
          "id": "cornerRadius",
          "labelAr": "تدوير الأركان",
          "type": "range",
          "min": 0,
          "max": 1000,
          "step": 1,
          "default": 0,
          "appliesTo": "shape",
          "effect": {
            "property": "pro.r",
            "unit": "px"
          },
          "priority": "P1"
        }
      ]
    },
    "design/line": {
      "id": "line",
      "lab": "design",
      "labelAr": "خط",
      "type": "tool",
      "category": "style",
      "options": [
        {
          "id": "stroke",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#15241e",
          "appliesTo": "style",
          "effect": {
            "property": "pro.stroke"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 500,
          "step": 1,
          "default": 0,
          "appliesTo": "stroke",
          "effect": {
            "property": "pro.sw",
            "unit": "px"
          },
          "priority": "P0"
        }
      ]
    },
    "design/arrow": {
      "id": "arrow",
      "lab": "design",
      "labelAr": "سهم",
      "type": "tool",
      "category": "style",
      "options": [
        {
          "id": "stroke",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#15241e",
          "appliesTo": "style",
          "effect": {
            "property": "pro.stroke"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 500,
          "step": 1,
          "default": 0,
          "appliesTo": "stroke",
          "effect": {
            "property": "pro.sw",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "arrowHead",
          "labelAr": "رأس السهم",
          "type": "select",
          "default": "tri",
          "options": [
            {
              "value": "tri",
              "labelAr": "سهم"
            },
            {
              "value": "open",
              "labelAr": "سهم مفتوح"
            },
            {
              "value": "dot",
              "labelAr": "دائرة"
            },
            {
              "value": "box",
              "labelAr": "مربع"
            },
            {
              "value": "bar",
              "labelAr": "شرطة"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "pro.ends"
          },
          "priority": "P0"
        }
      ]
    },
    "design/pen": {
      "id": "pen",
      "lab": "design",
      "labelAr": "قلم بيزييه",
      "type": "tool",
      "category": "style",
      "options": [
        {
          "id": "fill",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#d9b665",
          "appliesTo": "style",
          "effect": {
            "property": "pro.fill"
          },
          "priority": "P0"
        },
        {
          "id": "stroke",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#15241e",
          "appliesTo": "style",
          "effect": {
            "property": "pro.stroke"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 500,
          "step": 1,
          "default": 0,
          "appliesTo": "stroke",
          "effect": {
            "property": "pro.sw",
            "unit": "px"
          },
          "priority": "P0"
        }
      ]
    },
    "design/pencil": {
      "id": "pencil",
      "lab": "design",
      "labelAr": "قلم رصاص حر",
      "type": "tool",
      "category": "brush",
      "options": [
        {
          "id": "brushSize",
          "labelAr": "السُمك",
          "type": "range",
          "min": 1,
          "max": 200,
          "step": 1,
          "default": 14,
          "appliesTo": "brush",
          "effect": {
            "property": "pro.bsize",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "smoothing",
          "labelAr": "التنعيم",
          "type": "range",
          "min": 0,
          "max": 12,
          "step": 1,
          "default": 3,
          "appliesTo": "path",
          "effect": {
            "property": "pro.smooth"
          },
          "priority": "P0"
        }
      ]
    },
    "design/brush": {
      "id": "brush",
      "lab": "design",
      "labelAr": "فرشاة",
      "type": "tool",
      "category": "style",
      "options": [
        {
          "id": "fill",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#d9b665",
          "appliesTo": "style",
          "effect": {
            "property": "pro.fill"
          },
          "priority": "P0"
        },
        {
          "id": "brushSize",
          "labelAr": "السُمك",
          "type": "range",
          "min": 1,
          "max": 200,
          "step": 1,
          "default": 14,
          "appliesTo": "brush",
          "effect": {
            "property": "pro.bsize",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "smoothing",
          "labelAr": "التنعيم",
          "type": "range",
          "min": 0,
          "max": 12,
          "step": 1,
          "default": 3,
          "appliesTo": "path",
          "effect": {
            "property": "pro.smooth"
          },
          "priority": "P0"
        },
        {
          "id": "taper",
          "labelAr": "أطراف رفيعة",
          "type": "toggle",
          "default": true,
          "appliesTo": "brush",
          "effect": {
            "property": "pro.press"
          },
          "priority": "P0"
        }
      ]
    },
    "design/eraser": {
      "id": "eraser",
      "lab": "design",
      "labelAr": "ممحاة الأشكال",
      "type": "tool",
      "category": "brush",
      "options": [
        {
          "id": "eraserSize",
          "labelAr": "السُمك",
          "type": "range",
          "min": 1,
          "max": 200,
          "step": 1,
          "default": 24,
          "appliesTo": "brush",
          "effect": {
            "property": "pro.esize",
            "unit": "px"
          },
          "priority": "P0"
        }
      ]
    },
    "design/scissors": {
      "id": "scissors",
      "lab": "design",
      "labelAr": "مقص المسار",
      "type": "tool",
      "category": "general",
      "options": []
    },
    "design/knife": {
      "id": "knife",
      "lab": "design",
      "labelAr": "سكين",
      "type": "tool",
      "category": "general",
      "options": []
    },
    "design/text": {
      "id": "text",
      "lab": "design",
      "labelAr": "نص",
      "type": "tool",
      "category": "style",
      "options": [
        {
          "id": "fill",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#d9b665",
          "appliesTo": "style",
          "effect": {
            "property": "pro.fill"
          },
          "priority": "P0"
        }
      ]
    },
    "design/areaText": {
      "id": "areaText",
      "lab": "design",
      "labelAr": "نص داخل إطار",
      "type": "tool",
      "category": "style",
      "options": [
        {
          "id": "fill",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#d9b665",
          "appliesTo": "style",
          "effect": {
            "property": "pro.fill"
          },
          "priority": "P0"
        }
      ]
    },
    "design/image": {
      "id": "image",
      "lab": "design",
      "labelAr": "إضافة صور",
      "type": "tool",
      "category": "general",
      "options": []
    },
    "design/eraserDup": {
      "id": "eraserDup",
      "lab": "design",
      "labelAr": "ممحاة",
      "type": "tool",
      "category": "brush",
      "options": [
        {
          "id": "eraserSize",
          "labelAr": "السُمك",
          "type": "range",
          "min": 1,
          "max": 200,
          "step": 1,
          "default": 24,
          "appliesTo": "brush",
          "effect": {
            "property": "pro.esize",
            "unit": "px"
          },
          "priority": "P0"
        }
      ]
    },
    "design/crop": {
      "id": "crop",
      "lab": "design",
      "labelAr": "قص الصورة",
      "type": "tool",
      "category": "general",
      "options": []
    },
    "design/duplicate": {
      "id": "duplicate",
      "lab": "design",
      "labelAr": "تكرار",
      "type": "tool",
      "category": "general",
      "options": []
    },
    "design/dropper": {
      "id": "dropper",
      "lab": "design",
      "labelAr": "قطّارة اللون والمظهر",
      "type": "tool",
      "category": "style",
      "options": [
        {
          "id": "dropperTarget",
          "labelAr": "القطارة تغيّر",
          "type": "select",
          "default": "fill",
          "options": [
            {
              "value": "fill",
              "labelAr": "التعبئة"
            },
            {
              "value": "stroke",
              "labelAr": "الحد"
            }
          ],
          "appliesTo": "style",
          "effect": {
            "property": "pro.to"
          },
          "priority": "P1"
        }
      ]
    },
    "design/gradient": {
      "id": "gradient",
      "lab": "design",
      "labelAr": "أداة التدرج",
      "type": "tool",
      "category": "fill",
      "options": [
        {
          "id": "gradientType",
          "labelAr": "نوع التدرج",
          "type": "select",
          "default": "linear",
          "options": [
            {
              "value": "linear",
              "labelAr": "خطي"
            },
            {
              "value": "radial",
              "labelAr": "دائري"
            }
          ],
          "appliesTo": "fill",
          "effect": {
            "property": "pro.gtype"
          },
          "priority": "P0"
        },
        {
          "id": "fill",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#d9b665",
          "appliesTo": "style",
          "effect": {
            "property": "pro.fill"
          },
          "priority": "P0"
        },
        {
          "id": "stroke",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#15241e",
          "appliesTo": "style",
          "effect": {
            "property": "pro.stroke"
          },
          "priority": "P0"
        }
      ]
    },
    "design/ruler": {
      "id": "ruler",
      "lab": "design",
      "labelAr": "مسطرة القياس",
      "type": "tool",
      "category": "general",
      "options": []
    },
    "design/hand": {
      "id": "hand",
      "lab": "design",
      "labelAr": "يد التحريك",
      "type": "tool",
      "category": "general",
      "options": []
    },
    "design/zoom": {
      "id": "zoom",
      "lab": "design",
      "labelAr": "عدسة",
      "type": "tool",
      "category": "general",
      "options": []
    },
    "images/add": {
      "id": "add",
      "lab": "images",
      "labelAr": "إضافة صورة أو طبقة",
      "type": "tool",
      "category": "general",
      "options": []
    },
    "images/move": {
      "id": "move",
      "lab": "images",
      "labelAr": "تحريك",
      "type": "tool",
      "category": "style",
      "options": [
        {
          "id": "opacity",
          "labelAr": "العتامة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "style",
          "effect": {
            "property": "item.op",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "blend",
          "labelAr": "الدمج",
          "type": "select",
          "default": "normal",
          "options": [
            {
              "value": "normal",
              "labelAr": "عادي"
            },
            {
              "value": "multiply",
              "labelAr": "مضاعفة"
            },
            {
              "value": "screen",
              "labelAr": "شاشة"
            },
            {
              "value": "overlay",
              "labelAr": "تراكب"
            }
          ],
          "appliesTo": "style",
          "effect": {
            "property": "item.blend"
          },
          "priority": "P2"
        }
      ]
    },
    "images/marquee": {
      "id": "marquee",
      "lab": "images",
      "labelAr": "تحديد منطقة",
      "type": "tool",
      "category": "selection",
      "options": [
        {
          "id": "selectMode",
          "labelAr": "الطريقة",
          "type": "select",
          "default": "new",
          "options": [
            {
              "value": "new",
              "labelAr": "جديد"
            },
            {
              "value": "add",
              "labelAr": "إضافة"
            },
            {
              "value": "sub",
              "labelAr": "طرح"
            },
            {
              "value": "both",
              "labelAr": "المشترك"
            }
          ],
          "appliesTo": "selection",
          "effect": {
            "property": "opt.mode"
          },
          "priority": "P0"
        },
        {
          "id": "edgeSoftness",
          "labelAr": "نعومة الحافة",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 1,
          "default": 0,
          "appliesTo": "selection",
          "effect": {
            "property": "opt.soft",
            "unit": "px"
          },
          "priority": "P1"
        }
      ]
    },
    "images/ellipseSel": {
      "id": "ellipseSel",
      "lab": "images",
      "labelAr": "تحديد دائري",
      "type": "tool",
      "category": "selection",
      "options": [
        {
          "id": "selectMode",
          "labelAr": "الطريقة",
          "type": "select",
          "default": "new",
          "options": [
            {
              "value": "new",
              "labelAr": "جديد"
            },
            {
              "value": "add",
              "labelAr": "إضافة"
            },
            {
              "value": "sub",
              "labelAr": "طرح"
            },
            {
              "value": "both",
              "labelAr": "المشترك"
            }
          ],
          "appliesTo": "selection",
          "effect": {
            "property": "opt.mode"
          },
          "priority": "P0"
        },
        {
          "id": "edgeSoftness",
          "labelAr": "نعومة الحافة",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 1,
          "default": 0,
          "appliesTo": "selection",
          "effect": {
            "property": "opt.soft",
            "unit": "px"
          },
          "priority": "P1"
        }
      ]
    },
    "images/lassoSel": {
      "id": "lassoSel",
      "lab": "images",
      "labelAr": "تحديد حر",
      "type": "tool",
      "category": "selection",
      "options": [
        {
          "id": "selectMode",
          "labelAr": "الطريقة",
          "type": "select",
          "default": "new",
          "options": [
            {
              "value": "new",
              "labelAr": "جديد"
            },
            {
              "value": "add",
              "labelAr": "إضافة"
            },
            {
              "value": "sub",
              "labelAr": "طرح"
            },
            {
              "value": "both",
              "labelAr": "المشترك"
            }
          ],
          "appliesTo": "selection",
          "effect": {
            "property": "opt.mode"
          },
          "priority": "P0"
        },
        {
          "id": "edgeSoftness",
          "labelAr": "نعومة الحافة",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 1,
          "default": 0,
          "appliesTo": "selection",
          "effect": {
            "property": "opt.soft",
            "unit": "px"
          },
          "priority": "P1"
        }
      ]
    },
    "images/polySel": {
      "id": "polySel",
      "lab": "images",
      "labelAr": "تحديد مضلع",
      "type": "tool",
      "category": "selection",
      "options": [
        {
          "id": "selectMode",
          "labelAr": "الطريقة",
          "type": "select",
          "default": "new",
          "options": [
            {
              "value": "new",
              "labelAr": "جديد"
            },
            {
              "value": "add",
              "labelAr": "إضافة"
            },
            {
              "value": "sub",
              "labelAr": "طرح"
            },
            {
              "value": "both",
              "labelAr": "المشترك"
            }
          ],
          "appliesTo": "selection",
          "effect": {
            "property": "opt.mode"
          },
          "priority": "P0"
        },
        {
          "id": "edgeSoftness",
          "labelAr": "نعومة الحافة",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 1,
          "default": 0,
          "appliesTo": "selection",
          "effect": {
            "property": "opt.soft",
            "unit": "px"
          },
          "priority": "P1"
        }
      ]
    },
    "images/wand": {
      "id": "wand",
      "lab": "images",
      "labelAr": "تحديد باللون (العصا)",
      "type": "tool",
      "category": "selection",
      "options": [
        {
          "id": "selectMode",
          "labelAr": "الطريقة",
          "type": "select",
          "default": "new",
          "options": [
            {
              "value": "new",
              "labelAr": "جديد"
            },
            {
              "value": "add",
              "labelAr": "إضافة"
            },
            {
              "value": "sub",
              "labelAr": "طرح"
            },
            {
              "value": "both",
              "labelAr": "المشترك"
            }
          ],
          "appliesTo": "selection",
          "effect": {
            "property": "opt.mode"
          },
          "priority": "P0"
        },
        {
          "id": "tolerance",
          "labelAr": "السماح",
          "type": "range",
          "min": 0,
          "max": 60,
          "step": 1,
          "default": 12,
          "appliesTo": "selection",
          "effect": {
            "property": "opt.tol",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "contiguous",
          "labelAr": "المتصل فقط",
          "type": "toggle",
          "default": true,
          "appliesTo": "selection",
          "effect": {
            "property": "opt.near"
          },
          "priority": "P1"
        }
      ]
    },
    "images/quickSel": {
      "id": "quickSel",
      "lab": "images",
      "labelAr": "تحديد سريع",
      "type": "tool",
      "category": "general",
      "options": []
    },
    "images/maskBrush": {
      "id": "maskBrush",
      "lab": "images",
      "labelAr": "فرشاة القناع",
      "type": "tool",
      "category": "brush",
      "options": [
        {
          "id": "brushSize",
          "labelAr": "الحجم",
          "type": "range",
          "min": 1,
          "max": 800,
          "step": 1,
          "default": 80,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.size",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "brushHard",
          "labelAr": "الصلابة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 50,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.hard",
            "unit": "%"
          },
          "priority": "P0"
        },
        {
          "id": "brushOpacity",
          "labelAr": "القوة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.op",
            "unit": "%"
          },
          "priority": "P0"
        }
      ]
    },
    "images/brush": {
      "id": "brush",
      "lab": "images",
      "labelAr": "فرشاة الرسم",
      "type": "tool",
      "category": "brush",
      "options": [
        {
          "id": "brushColor",
          "labelAr": "لون الفرشاة",
          "type": "color",
          "default": "#d9482f",
          "appliesTo": "brush",
          "effect": {
            "property": "brush.color"
          },
          "priority": "P0"
        },
        {
          "id": "brushSize",
          "labelAr": "الحجم",
          "type": "range",
          "min": 1,
          "max": 800,
          "step": 1,
          "default": 80,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.size",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "brushHard",
          "labelAr": "الصلابة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 50,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.hard",
            "unit": "%"
          },
          "priority": "P0"
        },
        {
          "id": "brushOpacity",
          "labelAr": "القوة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.op",
            "unit": "%"
          },
          "priority": "P0"
        }
      ]
    },
    "images/erase": {
      "id": "erase",
      "lab": "images",
      "labelAr": "ممحاة",
      "type": "tool",
      "category": "brush",
      "options": [
        {
          "id": "brushSize",
          "labelAr": "الحجم",
          "type": "range",
          "min": 1,
          "max": 800,
          "step": 1,
          "default": 80,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.size",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "brushHard",
          "labelAr": "الصلابة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 50,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.hard",
            "unit": "%"
          },
          "priority": "P0"
        },
        {
          "id": "brushOpacity",
          "labelAr": "القوة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.op",
            "unit": "%"
          },
          "priority": "P0"
        }
      ]
    },
    "images/bucket": {
      "id": "bucket",
      "lab": "images",
      "labelAr": "دلو التعبئة",
      "type": "tool",
      "category": "style",
      "options": [
        {
          "id": "fillColor",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#d9482f",
          "appliesTo": "style",
          "effect": {
            "property": "pro.fill"
          },
          "priority": "P0"
        },
        {
          "id": "tolerance",
          "labelAr": "السماح",
          "type": "range",
          "min": 0,
          "max": 60,
          "step": 1,
          "default": 12,
          "appliesTo": "selection",
          "effect": {
            "property": "opt.tol",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "contiguous",
          "labelAr": "المتصل فقط",
          "type": "toggle",
          "default": true,
          "appliesTo": "selection",
          "effect": {
            "property": "opt.near"
          },
          "priority": "P1"
        }
      ]
    },
    "images/gradient": {
      "id": "gradient",
      "lab": "images",
      "labelAr": "تدرّج",
      "type": "tool",
      "category": "fill",
      "options": [
        {
          "id": "gradType",
          "labelAr": "التدرج",
          "type": "select",
          "default": "line",
          "options": [
            {
              "value": "line",
              "labelAr": "خطي"
            },
            {
              "value": "radial",
              "labelAr": "دائري"
            }
          ],
          "appliesTo": "fill",
          "effect": {
            "property": "pro.gtype"
          },
          "priority": "P1"
        },
        {
          "id": "fillColor",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#d9482f",
          "appliesTo": "style",
          "effect": {
            "property": "pro.fill"
          },
          "priority": "P0"
        }
      ]
    },
    "images/stamp": {
      "id": "stamp",
      "lab": "images",
      "labelAr": "ختم النسخ",
      "type": "tool",
      "category": "brush",
      "options": [
        {
          "id": "brushSize",
          "labelAr": "الحجم",
          "type": "range",
          "min": 1,
          "max": 800,
          "step": 1,
          "default": 80,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.size",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "brushHard",
          "labelAr": "الصلابة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 50,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.hard",
            "unit": "%"
          },
          "priority": "P0"
        },
        {
          "id": "brushOpacity",
          "labelAr": "القوة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.op",
            "unit": "%"
          },
          "priority": "P0"
        }
      ]
    },
    "images/heal": {
      "id": "heal",
      "lab": "images",
      "labelAr": "فرشاة المعالجة",
      "type": "tool",
      "category": "brush",
      "options": [
        {
          "id": "brushSize",
          "labelAr": "الحجم",
          "type": "range",
          "min": 1,
          "max": 800,
          "step": 1,
          "default": 80,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.size",
            "unit": "px"
          },
          "priority": "P0"
        }
      ]
    },
    "images/dodge": {
      "id": "dodge",
      "lab": "images",
      "labelAr": "تفتيح",
      "type": "tool",
      "category": "brush",
      "options": [
        {
          "id": "brushSize",
          "labelAr": "الحجم",
          "type": "range",
          "min": 1,
          "max": 800,
          "step": 1,
          "default": 80,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.size",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "brushHard",
          "labelAr": "الصلابة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 50,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.hard",
            "unit": "%"
          },
          "priority": "P0"
        },
        {
          "id": "healAmount",
          "labelAr": "القوة",
          "type": "range",
          "min": 2,
          "max": 100,
          "step": 1,
          "default": 35,
          "appliesTo": "tone",
          "effect": {
            "property": "pro.amt",
            "unit": "%"
          },
          "priority": "P0"
        },
        {
          "id": "healRange",
          "labelAr": "المدى",
          "type": "select",
          "default": "mid",
          "options": [
            {
              "value": "dark",
              "labelAr": "الظلال"
            },
            {
              "value": "mid",
              "labelAr": "المتوسط"
            },
            {
              "value": "light",
              "labelAr": "الإضاءة"
            }
          ],
          "appliesTo": "tone",
          "effect": {
            "property": "pro.range"
          },
          "priority": "P1"
        }
      ]
    },
    "images/burn": {
      "id": "burn",
      "lab": "images",
      "labelAr": "تغميق",
      "type": "tool",
      "category": "brush",
      "options": [
        {
          "id": "brushSize",
          "labelAr": "الحجم",
          "type": "range",
          "min": 1,
          "max": 800,
          "step": 1,
          "default": 80,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.size",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "brushHard",
          "labelAr": "الصلابة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 50,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.hard",
            "unit": "%"
          },
          "priority": "P0"
        },
        {
          "id": "healAmount",
          "labelAr": "القوة",
          "type": "range",
          "min": 2,
          "max": 100,
          "step": 1,
          "default": 35,
          "appliesTo": "tone",
          "effect": {
            "property": "pro.amt",
            "unit": "%"
          },
          "priority": "P0"
        },
        {
          "id": "healRange",
          "labelAr": "المدى",
          "type": "select",
          "default": "mid",
          "options": [
            {
              "value": "dark",
              "labelAr": "الظلال"
            },
            {
              "value": "mid",
              "labelAr": "المتوسط"
            },
            {
              "value": "light",
              "labelAr": "الإضاءة"
            }
          ],
          "appliesTo": "tone",
          "effect": {
            "property": "pro.range"
          },
          "priority": "P1"
        }
      ]
    },
    "images/sponge": {
      "id": "sponge",
      "lab": "images",
      "labelAr": "إسفنجة التشبع",
      "type": "tool",
      "category": "brush",
      "options": [
        {
          "id": "brushSize",
          "labelAr": "الحجم",
          "type": "range",
          "min": 1,
          "max": 800,
          "step": 1,
          "default": 80,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.size",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "brushHard",
          "labelAr": "الصلابة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 50,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.hard",
            "unit": "%"
          },
          "priority": "P0"
        },
        {
          "id": "healAmount",
          "labelAr": "القوة",
          "type": "range",
          "min": 2,
          "max": 100,
          "step": 1,
          "default": 35,
          "appliesTo": "tone",
          "effect": {
            "property": "pro.amt",
            "unit": "%"
          },
          "priority": "P0"
        }
      ]
    },
    "images/blur": {
      "id": "blur",
      "lab": "images",
      "labelAr": "فرشاة التمويه",
      "type": "tool",
      "category": "brush",
      "options": [
        {
          "id": "brushSize",
          "labelAr": "الحجم",
          "type": "range",
          "min": 1,
          "max": 800,
          "step": 1,
          "default": 80,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.size",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "brushHard",
          "labelAr": "الصلابة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 50,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.hard",
            "unit": "%"
          },
          "priority": "P0"
        },
        {
          "id": "brushOpacity",
          "labelAr": "القوة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.op",
            "unit": "%"
          },
          "priority": "P0"
        }
      ]
    },
    "images/sharpen": {
      "id": "sharpen",
      "lab": "images",
      "labelAr": "فرشاة الحدة",
      "type": "tool",
      "category": "brush",
      "options": [
        {
          "id": "brushSize",
          "labelAr": "الحجم",
          "type": "range",
          "min": 1,
          "max": 800,
          "step": 1,
          "default": 80,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.size",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "brushHard",
          "labelAr": "الصلابة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 50,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.hard",
            "unit": "%"
          },
          "priority": "P0"
        },
        {
          "id": "brushOpacity",
          "labelAr": "القوة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.op",
            "unit": "%"
          },
          "priority": "P0"
        }
      ]
    },
    "images/smudge": {
      "id": "smudge",
      "lab": "images",
      "labelAr": "تلطيخ",
      "type": "tool",
      "category": "brush",
      "options": [
        {
          "id": "brushSize",
          "labelAr": "الحجم",
          "type": "range",
          "min": 1,
          "max": 800,
          "step": 1,
          "default": 80,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.size",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "brushHard",
          "labelAr": "الصلابة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 50,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.hard",
            "unit": "%"
          },
          "priority": "P0"
        },
        {
          "id": "brushOpacity",
          "labelAr": "القوة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.op",
            "unit": "%"
          },
          "priority": "P0"
        }
      ]
    },
    "images/liquify": {
      "id": "liquify",
      "lab": "images",
      "labelAr": "تسييل",
      "type": "tool",
      "category": "brush",
      "options": [
        {
          "id": "brushSize",
          "labelAr": "الحجم",
          "type": "range",
          "min": 1,
          "max": 800,
          "step": 1,
          "default": 80,
          "appliesTo": "brush",
          "effect": {
            "property": "brush.size",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "liquifyMode",
          "labelAr": "نوع التسييل",
          "type": "select",
          "default": "push",
          "options": [
            {
              "value": "push",
              "labelAr": "دفع"
            },
            {
              "value": "twirl",
              "labelAr": "لف"
            },
            {
              "value": "pinch",
              "labelAr": "تضييق"
            },
            {
              "value": "expand",
              "labelAr": "توسيع"
            }
          ],
          "appliesTo": "liquify",
          "effect": {
            "property": "pro.liq"
          },
          "priority": "P1"
        }
      ]
    },
    "images/crop": {
      "id": "crop",
      "lab": "images",
      "labelAr": "قص وتعديل الميل",
      "type": "tool",
      "category": "crop",
      "options": [
        {
          "id": "cropRatio",
          "labelAr": "النسبة",
          "type": "select",
          "default": "free",
          "options": [
            {
              "value": "free",
              "labelAr": "حر"
            },
            {
              "value": "1:1",
              "labelAr": "مربع"
            },
            {
              "value": "4:3",
              "labelAr": "4:3"
            },
            {
              "value": "16:9",
              "labelAr": "16:9"
            },
            {
              "value": "9:16",
              "labelAr": "9:16"
            }
          ],
          "appliesTo": "crop",
          "effect": {
            "property": "X.cropR"
          },
          "priority": "P1"
        },
        {
          "id": "cropTilt",
          "labelAr": "الميل",
          "type": "range",
          "min": -45,
          "max": 45,
          "step": 0.1,
          "default": 0,
          "appliesTo": "crop",
          "effect": {
            "property": "X.crop.a",
            "unit": "°"
          },
          "priority": "P1"
        }
      ]
    },
    "images/perspective": {
      "id": "perspective",
      "lab": "images",
      "labelAr": "منظور",
      "type": "tool",
      "category": "transform",
      "options": [
        {
          "id": "perspMode",
          "labelAr": "المنظور",
          "type": "select",
          "default": "pull",
          "options": [
            {
              "value": "pull",
              "labelAr": "شد زوايا الطبقة"
            },
            {
              "value": "flat",
              "labelAr": "استقامة مستند أو واجهة"
            }
          ],
          "appliesTo": "transform",
          "effect": {
            "property": "pro.persp"
          },
          "priority": "P1"
        }
      ]
    },
    "images/dropper": {
      "id": "dropper",
      "lab": "images",
      "labelAr": "قطّارة اللون",
      "type": "tool",
      "category": "general",
      "options": []
    },
    "images/text": {
      "id": "text",
      "lab": "images",
      "labelAr": "نص",
      "type": "tool",
      "category": "text",
      "options": [
        {
          "id": "textSize",
          "labelAr": "حجم الخط",
          "type": "range",
          "min": 12,
          "max": 400,
          "step": 1,
          "default": 48,
          "appliesTo": "text",
          "effect": {
            "property": "vec.size",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "textWeight",
          "labelAr": "الوزن",
          "type": "select",
          "default": "400",
          "options": [
            {
              "value": "400",
              "labelAr": "عادي"
            },
            {
              "value": "600",
              "labelAr": "متوسط"
            },
            {
              "value": "700",
              "labelAr": "عريض"
            }
          ],
          "appliesTo": "text",
          "effect": {
            "property": "vec.weight"
          },
          "priority": "P1"
        },
        {
          "id": "textAlign",
          "labelAr": "محاذاة النص",
          "type": "select",
          "default": "right",
          "options": [
            {
              "value": "right",
              "labelAr": "يمين"
            },
            {
              "value": "center",
              "labelAr": "وسط"
            },
            {
              "value": "left",
              "labelAr": "يسار"
            }
          ],
          "appliesTo": "text",
          "effect": {
            "property": "vec.al"
          },
          "priority": "P2"
        },
        {
          "id": "fillColor",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#d9482f",
          "appliesTo": "style",
          "effect": {
            "property": "pro.fill"
          },
          "priority": "P0"
        }
      ]
    },
    "images/shape": {
      "id": "shape",
      "lab": "images",
      "labelAr": "شكل",
      "type": "tool",
      "category": "shape",
      "options": [
        {
          "id": "shapeType",
          "labelAr": "الشكل",
          "type": "select",
          "default": "rect",
          "options": [
            {
              "value": "rect",
              "labelAr": "مستطيل"
            },
            {
              "value": "ellipse",
              "labelAr": "دائرة"
            },
            {
              "value": "triangle",
              "labelAr": "مثلث"
            },
            {
              "value": "polygon",
              "labelAr": "مضلع"
            },
            {
              "value": "star",
              "labelAr": "نجمة"
            }
          ],
          "appliesTo": "shape",
          "effect": {
            "property": "pro.shape"
          },
          "priority": "P0"
        },
        {
          "id": "fillColor",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#d9482f",
          "appliesTo": "style",
          "effect": {
            "property": "pro.fill"
          },
          "priority": "P0"
        },
        {
          "id": "strokeColor",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#1b1c1f",
          "appliesTo": "style",
          "effect": {
            "property": "pro.stroke"
          },
          "priority": "P1"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 1,
          "default": 0,
          "appliesTo": "stroke",
          "effect": {
            "property": "pro.sw",
            "unit": "px"
          },
          "priority": "P1"
        },
        {
          "id": "cornerRadius",
          "labelAr": "الاستدارة",
          "type": "range",
          "min": 0,
          "max": 500,
          "step": 1,
          "default": 0,
          "appliesTo": "shape",
          "effect": {
            "property": "pro.r",
            "unit": "px"
          },
          "priority": "P1"
        },
        {
          "id": "sides",
          "labelAr": "عدد الأضلاع",
          "type": "range",
          "min": 3,
          "max": 60,
          "step": 1,
          "default": 5,
          "appliesTo": "shape",
          "effect": {
            "property": "pro.n"
          },
          "priority": "P2"
        }
      ]
    },
    "images/hand": {
      "id": "hand",
      "lab": "images",
      "labelAr": "يد التحريك",
      "type": "tool",
      "category": "general",
      "options": []
    },
    "images/zoom": {
      "id": "zoom",
      "lab": "images",
      "labelAr": "عدسة",
      "type": "tool",
      "category": "general",
      "options": []
    },
    "layout/select": {
      "id": "select",
      "lab": "layout",
      "labelAr": "تحديد",
      "type": "tool",
      "category": "align",
      "options": [
        {
          "id": "alignTo",
          "labelAr": "المحاذاة إلى",
          "type": "select",
          "default": "",
          "options": [
            {
              "value": "",
              "labelAr": "المحدد"
            },
            {
              "value": "page",
              "labelAr": "الصفحة"
            },
            {
              "value": "margin",
              "labelAr": "الهوامش"
            }
          ],
          "appliesTo": "align",
          "effect": {
            "property": "project.pro.alTo"
          },
          "priority": "P1"
        },
        {
          "id": "gridCols",
          "labelAr": "أعمدة الشبكة",
          "type": "range",
          "min": 0,
          "max": 24,
          "step": 1,
          "default": 6,
          "appliesTo": "page",
          "effect": {
            "property": "page.grid.cols"
          },
          "priority": "P2"
        },
        {
          "id": "pageMargin",
          "labelAr": "كل الهوامش",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 1,
          "default": 57,
          "appliesTo": "page",
          "effect": {
            "property": "page.margin",
            "unit": "px"
          },
          "priority": "P2"
        }
      ]
    },
    "layout/frame": {
      "id": "frame",
      "lab": "layout",
      "labelAr": "إطار",
      "type": "tool",
      "category": "fill",
      "options": [
        {
          "id": "fill",
          "labelAr": "التعبئة",
          "type": "color",
          "default": "#ffffff",
          "appliesTo": "fill",
          "effect": {
            "property": "node.fill"
          },
          "priority": "P0"
        },
        {
          "id": "stroke",
          "labelAr": "الحد",
          "type": "color",
          "default": "#15241e",
          "appliesTo": "stroke",
          "effect": {
            "property": "node.stroke"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سماكة الحد",
          "type": "range",
          "min": 0,
          "max": 500,
          "step": 1,
          "default": 0,
          "appliesTo": "stroke",
          "effect": {
            "property": "node.sWidth",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "dash",
          "labelAr": "شكل الحد",
          "type": "select",
          "default": "none",
          "options": [
            {
              "value": "none",
              "labelAr": "متصل"
            },
            {
              "value": "dash",
              "labelAr": "متقطع"
            },
            {
              "value": "dot",
              "labelAr": "منقط"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "node.dash"
          },
          "priority": "P1"
        },
        {
          "id": "cornerRadius",
          "labelAr": "استدارة الزوايا",
          "type": "range",
          "min": 0,
          "max": 400,
          "step": 1,
          "default": 0,
          "appliesTo": "shape",
          "effect": {
            "property": "node.r",
            "unit": "px"
          },
          "priority": "P1"
        },
        {
          "id": "opacity",
          "labelAr": "الوضوح",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "effect",
          "effect": {
            "property": "node.opacity",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "shadowOn",
          "labelAr": "ظل ساقط",
          "type": "toggle",
          "default": false,
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx"
          },
          "priority": "P1"
        },
        {
          "id": "shadowBlur",
          "labelAr": "نعومة الظل",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 1,
          "default": 16,
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx.blur",
            "unit": "px"
          },
          "priority": "P2"
        },
        {
          "id": "shadowY",
          "labelAr": "إزاحة الظل رأسياً",
          "type": "range",
          "min": -1000,
          "max": 1000,
          "step": 1,
          "default": 4,
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx.y",
            "unit": "px"
          },
          "priority": "P2"
        },
        {
          "id": "shadowAlpha",
          "labelAr": "قوة الظل",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 25,
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx.a",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "shadowColor",
          "labelAr": "لون الظل",
          "type": "color",
          "default": "#0a1f18",
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx.color"
          },
          "priority": "P2"
        },
        {
          "id": "widthMode",
          "labelAr": "سلوك العرض",
          "type": "select",
          "default": "fixed",
          "options": [
            {
              "value": "fixed",
              "labelAr": "ثابت"
            },
            {
              "value": "hug",
              "labelAr": "حسب المحتوى"
            },
            {
              "value": "fill",
              "labelAr": "املأ الإطار"
            }
          ],
          "appliesTo": "layout",
          "effect": {
            "property": "node.sw"
          },
          "priority": "P1"
        },
        {
          "id": "heightMode",
          "labelAr": "سلوك الارتفاع",
          "type": "select",
          "default": "fixed",
          "options": [
            {
              "value": "fixed",
              "labelAr": "ثابت"
            },
            {
              "value": "hug",
              "labelAr": "حسب المحتوى"
            },
            {
              "value": "fill",
              "labelAr": "املأ الإطار"
            }
          ],
          "appliesTo": "layout",
          "effect": {
            "property": "node.sh"
          },
          "priority": "P1"
        },
        {
          "id": "layoutDir",
          "labelAr": "التخطيط التلقائي",
          "type": "select",
          "default": "none",
          "options": [
            {
              "value": "none",
              "labelAr": "حر"
            },
            {
              "value": "row",
              "labelAr": "صف أفقي"
            },
            {
              "value": "col",
              "labelAr": "عمود رأسي"
            }
          ],
          "appliesTo": "layout",
          "effect": {
            "property": "node.dir"
          },
          "priority": "P0"
        },
        {
          "id": "gap",
          "labelAr": "المسافة بين العناصر",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 1,
          "default": 8,
          "appliesTo": "layout",
          "effect": {
            "property": "node.gap",
            "unit": "px"
          },
          "priority": "P1"
        },
        {
          "id": "pad",
          "labelAr": "الحشوة من كل الجهات",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 1,
          "default": 16,
          "appliesTo": "layout",
          "effect": {
            "property": "node.pad",
            "unit": "px"
          },
          "priority": "P1"
        },
        {
          "id": "align",
          "labelAr": "محاذاة العناصر",
          "type": "select",
          "default": "start",
          "options": [
            {
              "value": "start",
              "labelAr": "البداية"
            },
            {
              "value": "center",
              "labelAr": "الوسط"
            },
            {
              "value": "end",
              "labelAr": "النهاية"
            }
          ],
          "appliesTo": "layout",
          "effect": {
            "property": "node.align"
          },
          "priority": "P2"
        },
        {
          "id": "justify",
          "labelAr": "التوزيع",
          "type": "select",
          "default": "start",
          "options": [
            {
              "value": "start",
              "labelAr": "من البداية"
            },
            {
              "value": "center",
              "labelAr": "في الوسط"
            },
            {
              "value": "end",
              "labelAr": "في النهاية"
            },
            {
              "value": "between",
              "labelAr": "موزّع بالتساوي"
            }
          ],
          "appliesTo": "layout",
          "effect": {
            "property": "node.justify"
          },
          "priority": "P2"
        },
        {
          "id": "rev",
          "labelAr": "يبدأ من اليمين",
          "type": "toggle",
          "default": true,
          "appliesTo": "layout",
          "effect": {
            "property": "node.rev"
          },
          "priority": "P2"
        },
        {
          "id": "clip",
          "labelAr": "قص ما يخرج عن الإطار",
          "type": "toggle",
          "default": true,
          "appliesTo": "layout",
          "effect": {
            "property": "node.clip"
          },
          "priority": "P2"
        }
      ]
    },
    "layout/rect": {
      "id": "rect",
      "lab": "layout",
      "labelAr": "مستطيل",
      "type": "tool",
      "category": "fill",
      "options": [
        {
          "id": "fill",
          "labelAr": "التعبئة",
          "type": "color",
          "default": "#0f6b53",
          "appliesTo": "fill",
          "effect": {
            "property": "node.fill"
          },
          "priority": "P0"
        },
        {
          "id": "stroke",
          "labelAr": "الحد",
          "type": "color",
          "default": "#15241e",
          "appliesTo": "stroke",
          "effect": {
            "property": "node.stroke"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سماكة الحد",
          "type": "range",
          "min": 0,
          "max": 500,
          "step": 1,
          "default": 0,
          "appliesTo": "stroke",
          "effect": {
            "property": "node.sWidth",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "dash",
          "labelAr": "شكل الحد",
          "type": "select",
          "default": "none",
          "options": [
            {
              "value": "none",
              "labelAr": "متصل"
            },
            {
              "value": "dash",
              "labelAr": "متقطع"
            },
            {
              "value": "dot",
              "labelAr": "منقط"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "node.dash"
          },
          "priority": "P1"
        },
        {
          "id": "cornerRadius",
          "labelAr": "استدارة الزوايا",
          "type": "range",
          "min": 0,
          "max": 400,
          "step": 1,
          "default": 0,
          "appliesTo": "shape",
          "effect": {
            "property": "node.r",
            "unit": "px"
          },
          "priority": "P1"
        },
        {
          "id": "opacity",
          "labelAr": "الوضوح",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "effect",
          "effect": {
            "property": "node.opacity",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "shadowOn",
          "labelAr": "ظل ساقط",
          "type": "toggle",
          "default": false,
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx"
          },
          "priority": "P1"
        },
        {
          "id": "shadowBlur",
          "labelAr": "نعومة الظل",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 1,
          "default": 16,
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx.blur",
            "unit": "px"
          },
          "priority": "P2"
        },
        {
          "id": "shadowY",
          "labelAr": "إزاحة الظل رأسياً",
          "type": "range",
          "min": -1000,
          "max": 1000,
          "step": 1,
          "default": 4,
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx.y",
            "unit": "px"
          },
          "priority": "P2"
        },
        {
          "id": "shadowAlpha",
          "labelAr": "قوة الظل",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 25,
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx.a",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "shadowColor",
          "labelAr": "لون الظل",
          "type": "color",
          "default": "#0a1f18",
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx.color"
          },
          "priority": "P2"
        }
      ]
    },
    "layout/ellipse": {
      "id": "ellipse",
      "lab": "layout",
      "labelAr": "قطع ناقص",
      "type": "tool",
      "category": "fill",
      "options": [
        {
          "id": "fill",
          "labelAr": "التعبئة",
          "type": "color",
          "default": "#d9b665",
          "appliesTo": "fill",
          "effect": {
            "property": "node.fill"
          },
          "priority": "P0"
        },
        {
          "id": "stroke",
          "labelAr": "الحد",
          "type": "color",
          "default": "#15241e",
          "appliesTo": "stroke",
          "effect": {
            "property": "node.stroke"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سماكة الحد",
          "type": "range",
          "min": 0,
          "max": 500,
          "step": 1,
          "default": 0,
          "appliesTo": "stroke",
          "effect": {
            "property": "node.sWidth",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "dash",
          "labelAr": "شكل الحد",
          "type": "select",
          "default": "none",
          "options": [
            {
              "value": "none",
              "labelAr": "متصل"
            },
            {
              "value": "dash",
              "labelAr": "متقطع"
            },
            {
              "value": "dot",
              "labelAr": "منقط"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "node.dash"
          },
          "priority": "P1"
        },
        {
          "id": "opacity",
          "labelAr": "الوضوح",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "effect",
          "effect": {
            "property": "node.opacity",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "shadowOn",
          "labelAr": "ظل ساقط",
          "type": "toggle",
          "default": false,
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx"
          },
          "priority": "P1"
        },
        {
          "id": "shadowBlur",
          "labelAr": "نعومة الظل",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 1,
          "default": 16,
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx.blur",
            "unit": "px"
          },
          "priority": "P2"
        },
        {
          "id": "shadowY",
          "labelAr": "إزاحة الظل رأسياً",
          "type": "range",
          "min": -1000,
          "max": 1000,
          "step": 1,
          "default": 4,
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx.y",
            "unit": "px"
          },
          "priority": "P2"
        },
        {
          "id": "shadowAlpha",
          "labelAr": "قوة الظل",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 25,
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx.a",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "shadowColor",
          "labelAr": "لون الظل",
          "type": "color",
          "default": "#0a1f18",
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx.color"
          },
          "priority": "P2"
        }
      ]
    },
    "layout/line": {
      "id": "line",
      "lab": "layout",
      "labelAr": "خط",
      "type": "tool",
      "category": "stroke",
      "options": [
        {
          "id": "stroke",
          "labelAr": "الحد",
          "type": "color",
          "default": "#15241e",
          "appliesTo": "stroke",
          "effect": {
            "property": "node.stroke"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سماكة الحد",
          "type": "range",
          "min": 0,
          "max": 500,
          "step": 1,
          "default": 2,
          "appliesTo": "stroke",
          "effect": {
            "property": "node.sWidth",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "dash",
          "labelAr": "شكل الحد",
          "type": "select",
          "default": "none",
          "options": [
            {
              "value": "none",
              "labelAr": "متصل"
            },
            {
              "value": "dash",
              "labelAr": "متقطع"
            },
            {
              "value": "dot",
              "labelAr": "منقط"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "node.dash"
          },
          "priority": "P1"
        },
        {
          "id": "opacity",
          "labelAr": "الوضوح",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "effect",
          "effect": {
            "property": "node.opacity",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "arrowStart",
          "labelAr": "سهم في البداية",
          "type": "toggle",
          "default": false,
          "appliesTo": "stroke",
          "effect": {
            "property": "node.pro.a0"
          },
          "priority": "P1"
        },
        {
          "id": "arrowEnd",
          "labelAr": "سهم في النهاية",
          "type": "toggle",
          "default": false,
          "appliesTo": "stroke",
          "effect": {
            "property": "node.pro.a1"
          },
          "priority": "P1"
        }
      ]
    },
    "layout/text": {
      "id": "text",
      "lab": "layout",
      "labelAr": "نص",
      "type": "tool",
      "category": "fill",
      "options": [
        {
          "id": "fill",
          "labelAr": "التعبئة",
          "type": "color",
          "default": "#15241e",
          "appliesTo": "fill",
          "effect": {
            "property": "node.fill"
          },
          "priority": "P0"
        },
        {
          "id": "opacity",
          "labelAr": "الوضوح",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "effect",
          "effect": {
            "property": "node.opacity",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "textFont",
          "labelAr": "الخط",
          "type": "select",
          "default": "ui",
          "options": [
            {
              "value": "ui",
              "labelAr": "واجهة"
            },
            {
              "value": "sans",
              "labelAr": "تاهوما"
            },
            {
              "value": "arial",
              "labelAr": "أريال"
            },
            {
              "value": "serif",
              "labelAr": "نسخ"
            },
            {
              "value": "mono",
              "labelAr": "ثابت العرض"
            }
          ],
          "appliesTo": "text",
          "effect": {
            "property": "node.font"
          },
          "priority": "P1"
        },
        {
          "id": "fontSize",
          "labelAr": "حجم الخط",
          "type": "range",
          "min": 6,
          "max": 400,
          "step": 1,
          "default": 16,
          "appliesTo": "text",
          "effect": {
            "property": "node.size",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "fontWeight",
          "labelAr": "سُمك الخط",
          "type": "select",
          "default": "400",
          "options": [
            {
              "value": "400",
              "labelAr": "عادي"
            },
            {
              "value": "600",
              "labelAr": "متوسط"
            },
            {
              "value": "700",
              "labelAr": "عريض"
            }
          ],
          "appliesTo": "text",
          "effect": {
            "property": "node.weight"
          },
          "priority": "P1"
        },
        {
          "id": "letterSpacing",
          "labelAr": "تباعد الحروف اللاتينية",
          "type": "range",
          "min": -20,
          "max": 100,
          "step": 1,
          "default": 0,
          "appliesTo": "text",
          "effect": {
            "property": "node.ls",
            "unit": "px"
          },
          "priority": "P2"
        },
        {
          "id": "lineHeight",
          "labelAr": "ارتفاع السطر",
          "type": "range",
          "min": 0.5,
          "max": 5,
          "step": 0.05,
          "default": 1.75,
          "appliesTo": "text",
          "effect": {
            "property": "node.lh"
          },
          "priority": "P1"
        },
        {
          "id": "textAlign",
          "labelAr": "محاذاة النص",
          "type": "select",
          "default": "right",
          "options": [
            {
              "value": "right",
              "labelAr": "يمين"
            },
            {
              "value": "center",
              "labelAr": "وسط"
            },
            {
              "value": "left",
              "labelAr": "يسار"
            },
            {
              "value": "justify",
              "labelAr": "ضبط الجانبين"
            }
          ],
          "appliesTo": "text",
          "effect": {
            "property": "node.al"
          },
          "priority": "P1"
        }
      ]
    },
    "layout/image": {
      "id": "image",
      "lab": "layout",
      "labelAr": "إضافة صور",
      "type": "tool",
      "category": "image",
      "options": [
        {
          "id": "imageFit",
          "labelAr": "ملاءمة الصورة",
          "type": "select",
          "default": "cover",
          "options": [
            {
              "value": "cover",
              "labelAr": "غطِّ الإطار"
            },
            {
              "value": "contain",
              "labelAr": "كاملة داخل الإطار"
            },
            {
              "value": "fill",
              "labelAr": "مدّ على الإطار"
            }
          ],
          "appliesTo": "image",
          "effect": {
            "property": "node.fit"
          },
          "priority": "P0"
        },
        {
          "id": "imagePosX",
          "labelAr": "الموضع أفقياً",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 50,
          "appliesTo": "image",
          "effect": {
            "property": "node.px",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "imagePosY",
          "labelAr": "الموضع رأسياً",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 50,
          "appliesTo": "image",
          "effect": {
            "property": "node.py",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "cornerRadius",
          "labelAr": "استدارة الزوايا",
          "type": "range",
          "min": 0,
          "max": 400,
          "step": 1,
          "default": 0,
          "appliesTo": "shape",
          "effect": {
            "property": "node.r",
            "unit": "px"
          },
          "priority": "P1"
        },
        {
          "id": "opacity",
          "labelAr": "الوضوح",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "effect",
          "effect": {
            "property": "node.opacity",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "shadowOn",
          "labelAr": "ظل ساقط",
          "type": "toggle",
          "default": false,
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx"
          },
          "priority": "P1"
        },
        {
          "id": "shadowBlur",
          "labelAr": "نعومة الظل",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 1,
          "default": 16,
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx.blur",
            "unit": "px"
          },
          "priority": "P2"
        },
        {
          "id": "shadowY",
          "labelAr": "إزاحة الظل رأسياً",
          "type": "range",
          "min": -1000,
          "max": 1000,
          "step": 1,
          "default": 4,
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx.y",
            "unit": "px"
          },
          "priority": "P2"
        },
        {
          "id": "shadowAlpha",
          "labelAr": "قوة الظل",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 25,
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx.a",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "shadowColor",
          "labelAr": "لون الظل",
          "type": "color",
          "default": "#0a1f18",
          "appliesTo": "effect",
          "effect": {
            "property": "node.fx.color"
          },
          "priority": "P2"
        }
      ]
    },
    "motion/add": {
      "id": "add",
      "lab": "motion",
      "labelAr": "إضافة شكل أو مشهد جاهز",
      "type": "tool",
      "category": "shape",
      "options": [
        {
          "id": "shape",
          "labelAr": "الشكل",
          "type": "select",
          "default": "rect",
          "options": [
            {
              "value": "rect",
              "labelAr": "مستطيل"
            },
            {
              "value": "ellipse",
              "labelAr": "دائرة"
            },
            {
              "value": "star",
              "labelAr": "نجمة"
            },
            {
              "value": "poly",
              "labelAr": "مضلع"
            },
            {
              "value": "line",
              "labelAr": "خط"
            }
          ],
          "appliesTo": "shape",
          "effect": {
            "property": "layer.shape"
          },
          "priority": "P0"
        },
        {
          "id": "width",
          "labelAr": "العرض (0 تلقائي)",
          "type": "range",
          "min": 0,
          "max": 4000,
          "step": 1,
          "default": 0,
          "appliesTo": "shape",
          "effect": {
            "property": "layer.w",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "height",
          "labelAr": "الارتفاع (0 تلقائي)",
          "type": "range",
          "min": 0,
          "max": 4000,
          "step": 1,
          "default": 0,
          "appliesTo": "shape",
          "effect": {
            "property": "layer.h",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "fill",
          "labelAr": "التعبئة",
          "type": "color",
          "default": "#31c79a",
          "appliesTo": "style",
          "effect": {
            "property": "layer.fill"
          },
          "priority": "P0"
        },
        {
          "id": "strokeOn",
          "labelAr": "حد ظاهر",
          "type": "toggle",
          "default": false,
          "appliesTo": "stroke",
          "effect": {
            "property": "layer.strokeOn"
          },
          "priority": "P1"
        },
        {
          "id": "stroke",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#31c79a",
          "appliesTo": "stroke",
          "effect": {
            "property": "layer.stroke"
          },
          "priority": "P1"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 400,
          "step": 1,
          "default": 12,
          "appliesTo": "stroke",
          "effect": {
            "property": "layer.sw",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "cornerRadius",
          "labelAr": "استدارة الأركان",
          "type": "range",
          "min": 0,
          "max": 2000,
          "step": 1,
          "default": 0,
          "appliesTo": "shape",
          "effect": {
            "property": "layer.r",
            "unit": "px"
          },
          "priority": "P1"
        },
        {
          "id": "duration",
          "labelAr": "المدة (0 = طول المشهد)",
          "type": "range",
          "min": 0,
          "max": 60,
          "step": 0.1,
          "default": 0,
          "appliesTo": "timing",
          "effect": {
            "property": "layer.dur",
            "unit": "s"
          },
          "priority": "P0"
        },
        {
          "id": "delay",
          "labelAr": "التأخير",
          "type": "range",
          "min": 0,
          "max": 30,
          "step": 0.1,
          "default": 0,
          "appliesTo": "timing",
          "effect": {
            "property": "layer.start",
            "unit": "s"
          },
          "priority": "P0"
        },
        {
          "id": "easing",
          "labelAr": "منحنى الحركة",
          "type": "select",
          "default": "inout",
          "options": [
            {
              "value": "linear",
              "labelAr": "خطي"
            },
            {
              "value": "ease",
              "labelAr": "ناعم"
            },
            {
              "value": "in",
              "labelAr": "يبدأ ببطء"
            },
            {
              "value": "out",
              "labelAr": "ينتهي ببطء"
            },
            {
              "value": "inout",
              "labelAr": "بطيء في الطرفين"
            },
            {
              "value": "back",
              "labelAr": "يتجاوز ثم يعود"
            },
            {
              "value": "spring",
              "labelAr": "زنبرك"
            },
            {
              "value": "bounce",
              "labelAr": "ارتداد"
            }
          ],
          "appliesTo": "timing",
          "effect": {
            "property": "layer.keys.ease"
          },
          "priority": "P1"
        },
        {
          "id": "repeat",
          "labelAr": "تكرار الحركة",
          "type": "select",
          "default": "none",
          "options": [
            {
              "value": "none",
              "labelAr": "لا يتكرر"
            },
            {
              "value": "cycle",
              "labelAr": "يتكرر من البداية"
            },
            {
              "value": "pingpong",
              "labelAr": "ذهاب وعودة"
            },
            {
              "value": "offset",
              "labelAr": "يتراكم"
            }
          ],
          "appliesTo": "timing",
          "effect": {
            "property": "layer.keys.loop"
          },
          "priority": "P2"
        }
      ]
    },
    "motion/text": {
      "id": "text",
      "lab": "motion",
      "labelAr": "إضافة نص",
      "type": "tool",
      "category": "text",
      "options": [
        {
          "id": "textSize",
          "labelAr": "حجم الخط",
          "type": "range",
          "min": 8,
          "max": 400,
          "step": 1,
          "default": 120,
          "appliesTo": "text",
          "effect": {
            "property": "layer.size",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "textWeight",
          "labelAr": "سُمك الخط",
          "type": "select",
          "default": "700",
          "options": [
            {
              "value": "400",
              "labelAr": "عادي"
            },
            {
              "value": "600",
              "labelAr": "نصف عريض"
            },
            {
              "value": "700",
              "labelAr": "عريض"
            }
          ],
          "appliesTo": "text",
          "effect": {
            "property": "layer.weight"
          },
          "priority": "P2"
        },
        {
          "id": "textFont",
          "labelAr": "الخط",
          "type": "select",
          "default": "ui",
          "options": [
            {
              "value": "ui",
              "labelAr": "واجهة"
            },
            {
              "value": "sans",
              "labelAr": "تاهوما"
            },
            {
              "value": "arial",
              "labelAr": "أريال"
            },
            {
              "value": "serif",
              "labelAr": "نسخ"
            },
            {
              "value": "mono",
              "labelAr": "ثابت العرض"
            }
          ],
          "appliesTo": "text",
          "effect": {
            "property": "layer.font"
          },
          "priority": "P1"
        },
        {
          "id": "textFill",
          "labelAr": "لون النص",
          "type": "color",
          "default": "#ffffff",
          "appliesTo": "text",
          "effect": {
            "property": "layer.fill"
          },
          "priority": "P0"
        },
        {
          "id": "textAlign",
          "labelAr": "محاذاة النص",
          "type": "select",
          "default": "center",
          "options": [
            {
              "value": "center",
              "labelAr": "وسط"
            },
            {
              "value": "right",
              "labelAr": "يمين"
            },
            {
              "value": "left",
              "labelAr": "يسار"
            }
          ],
          "appliesTo": "text",
          "effect": {
            "property": "layer.al"
          },
          "priority": "P1"
        },
        {
          "id": "lineHeight",
          "labelAr": "تباعد السطور",
          "type": "range",
          "min": 0.8,
          "max": 3,
          "step": 0.05,
          "default": 1.35,
          "appliesTo": "text",
          "effect": {
            "property": "layer.lh"
          },
          "priority": "P2"
        },
        {
          "id": "letterSpacing",
          "labelAr": "تباعد الحروف",
          "type": "range",
          "min": -20,
          "max": 200,
          "step": 1,
          "default": 0,
          "appliesTo": "text",
          "effect": {
            "property": "layer.ls",
            "unit": "px"
          },
          "priority": "P2"
        },
        {
          "id": "duration",
          "labelAr": "المدة (0 = طول المشهد)",
          "type": "range",
          "min": 0,
          "max": 60,
          "step": 0.1,
          "default": 0,
          "appliesTo": "timing",
          "effect": {
            "property": "layer.dur",
            "unit": "s"
          },
          "priority": "P0"
        },
        {
          "id": "delay",
          "labelAr": "التأخير",
          "type": "range",
          "min": 0,
          "max": 30,
          "step": 0.1,
          "default": 0,
          "appliesTo": "timing",
          "effect": {
            "property": "layer.start",
            "unit": "s"
          },
          "priority": "P0"
        }
      ]
    },
    "motion/pen": {
      "id": "pen",
      "lab": "motion",
      "labelAr": "رسم مسار",
      "type": "tool",
      "category": "stroke",
      "options": [
        {
          "id": "stroke",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#31c79a",
          "appliesTo": "stroke",
          "effect": {
            "property": "layer.stroke"
          },
          "priority": "P1"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 400,
          "step": 1,
          "default": 12,
          "appliesTo": "stroke",
          "effect": {
            "property": "layer.sw",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "penSmooth",
          "labelAr": "تنعيم المسار",
          "type": "range",
          "min": 0,
          "max": 1,
          "step": 0.05,
          "default": 0,
          "appliesTo": "path",
          "effect": {
            "property": "path.smooth"
          },
          "priority": "P0"
        },
        {
          "id": "penStart",
          "labelAr": "بداية الخط",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 0,
          "appliesTo": "path",
          "effect": {
            "property": "path.ts",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "penEnd",
          "labelAr": "نهاية الخط",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "path",
          "effect": {
            "property": "path.te",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "duration",
          "labelAr": "المدة (0 = طول المشهد)",
          "type": "range",
          "min": 0,
          "max": 60,
          "step": 0.1,
          "default": 0,
          "appliesTo": "timing",
          "effect": {
            "property": "layer.dur",
            "unit": "s"
          },
          "priority": "P0"
        },
        {
          "id": "delay",
          "labelAr": "التأخير",
          "type": "range",
          "min": 0,
          "max": 30,
          "step": 0.1,
          "default": 0,
          "appliesTo": "timing",
          "effect": {
            "property": "layer.start",
            "unit": "s"
          },
          "priority": "P0"
        },
        {
          "id": "easing",
          "labelAr": "منحنى الحركة",
          "type": "select",
          "default": "inout",
          "options": [
            {
              "value": "linear",
              "labelAr": "خطي"
            },
            {
              "value": "ease",
              "labelAr": "ناعم"
            },
            {
              "value": "in",
              "labelAr": "يبدأ ببطء"
            },
            {
              "value": "out",
              "labelAr": "ينتهي ببطء"
            },
            {
              "value": "inout",
              "labelAr": "بطيء في الطرفين"
            },
            {
              "value": "back",
              "labelAr": "يتجاوز ثم يعود"
            },
            {
              "value": "spring",
              "labelAr": "زنبرك"
            },
            {
              "value": "bounce",
              "labelAr": "ارتداد"
            }
          ],
          "appliesTo": "timing",
          "effect": {
            "property": "layer.keys.ease"
          },
          "priority": "P1"
        }
      ]
    },
    "motion/image": {
      "id": "image",
      "lab": "motion",
      "labelAr": "إضافة صورة أو SVG",
      "type": "tool",
      "category": "media",
      "options": [
        {
          "id": "imageFit",
          "labelAr": "ملاءمة الصورة",
          "type": "select",
          "default": "contain",
          "options": [
            {
              "value": "contain",
              "labelAr": "احتواء هادئ (٨٠٪)"
            },
            {
              "value": "cover",
              "labelAr": "ملء الإطار"
            }
          ],
          "appliesTo": "media",
          "effect": {
            "property": "layer.fit"
          },
          "priority": "P1"
        },
        {
          "id": "width",
          "labelAr": "العرض (0 تلقائي)",
          "type": "range",
          "min": 0,
          "max": 4000,
          "step": 1,
          "default": 0,
          "appliesTo": "shape",
          "effect": {
            "property": "layer.w",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "height",
          "labelAr": "الارتفاع (0 تلقائي)",
          "type": "range",
          "min": 0,
          "max": 4000,
          "step": 1,
          "default": 0,
          "appliesTo": "shape",
          "effect": {
            "property": "layer.h",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "imageOpacity",
          "labelAr": "الوضوح",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "style",
          "effect": {
            "property": "layer.op",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "duration",
          "labelAr": "المدة (0 = طول المشهد)",
          "type": "range",
          "min": 0,
          "max": 60,
          "step": 0.1,
          "default": 0,
          "appliesTo": "timing",
          "effect": {
            "property": "layer.dur",
            "unit": "s"
          },
          "priority": "P0"
        },
        {
          "id": "delay",
          "labelAr": "التأخير",
          "type": "range",
          "min": 0,
          "max": 30,
          "step": 0.1,
          "default": 0,
          "appliesTo": "timing",
          "effect": {
            "property": "layer.start",
            "unit": "s"
          },
          "priority": "P0"
        }
      ]
    },
    "motion/duplicate": {
      "id": "duplicate",
      "lab": "motion",
      "labelAr": "تكرار الطبقة",
      "type": "tool",
      "category": "transform",
      "options": [
        {
          "id": "dupCount",
          "labelAr": "عدد النسخ",
          "type": "range",
          "min": 1,
          "max": 20,
          "step": 1,
          "default": 1,
          "appliesTo": "transform",
          "effect": {
            "property": "dup.count"
          },
          "priority": "P1"
        },
        {
          "id": "dupSpacing",
          "labelAr": "المسافة بين النسخ",
          "type": "range",
          "min": 0,
          "max": 500,
          "step": 1,
          "default": 16,
          "appliesTo": "transform",
          "effect": {
            "property": "dup.spacing",
            "unit": "px"
          },
          "priority": "P1"
        },
        {
          "id": "dupOffset",
          "labelAr": "إزاحة النسخة الأولى",
          "type": "range",
          "min": 0,
          "max": 500,
          "step": 1,
          "default": 0,
          "appliesTo": "transform",
          "effect": {
            "property": "dup.offset",
            "unit": "px"
          },
          "priority": "P2"
        },
        {
          "id": "dupDir",
          "labelAr": "اتجاه التكرار",
          "type": "select",
          "default": "r",
          "options": [
            {
              "value": "r",
              "labelAr": "من اليمين"
            },
            {
              "value": "l",
              "labelAr": "من اليسار"
            },
            {
              "value": "u",
              "labelAr": "من الأعلى"
            },
            {
              "value": "d",
              "labelAr": "من الأسفل"
            }
          ],
          "appliesTo": "transform",
          "effect": {
            "property": "dup.dir"
          },
          "priority": "P2"
        }
      ]
    },
    "motion/delete": {
      "id": "delete",
      "lab": "motion",
      "labelAr": "حذف",
      "type": "tool",
      "category": "general",
      "options": [
        {
          "id": "deleteChildren",
          "labelAr": "احذف التابعات معها",
          "type": "toggle",
          "default": false,
          "appliesTo": "general",
          "effect": {
            "property": "delete.withChildren"
          },
          "priority": "P1"
        },
        {
          "id": "deleteLocked",
          "labelAr": "احذف المقفلة أيضاً",
          "type": "toggle",
          "default": false,
          "appliesTo": "general",
          "effect": {
            "property": "delete.includeLocked"
          },
          "priority": "P2"
        },
        {
          "id": "deleteConfirm",
          "labelAr": "اسأل قبل الحذف",
          "type": "toggle",
          "default": false,
          "appliesTo": "general",
          "effect": {
            "property": "delete.confirm"
          },
          "priority": "P2"
        }
      ]
    },
    "vector/select": {
      "id": "select",
      "lab": "vector",
      "labelAr": "تحديد",
      "type": "tool",
      "category": "edit",
      "options": [
        {
          "id": "snap",
          "labelAr": "الالتصاق بالشبكة",
          "type": "toggle",
          "default": false,
          "appliesTo": "edit",
          "effect": {
            "property": "view.snapGrid"
          },
          "priority": "P2"
        },
        {
          "id": "snapObjects",
          "labelAr": "الالتصاق بالأجسام",
          "type": "toggle",
          "default": true,
          "appliesTo": "edit",
          "effect": {
            "property": "view.snapObjects"
          },
          "priority": "P2"
        },
        {
          "id": "smart",
          "labelAr": "دلائل المحاذاة الذكية",
          "type": "toggle",
          "default": true,
          "appliesTo": "edit",
          "effect": {
            "property": "view.smart"
          },
          "priority": "P1"
        },
        {
          "id": "grid",
          "labelAr": "عرض الشبكة",
          "type": "toggle",
          "default": true,
          "appliesTo": "edit",
          "effect": {
            "property": "view.showGrid"
          },
          "priority": "P2"
        },
        {
          "id": "rulers",
          "labelAr": "عرض المساطر",
          "type": "toggle",
          "default": true,
          "appliesTo": "edit",
          "effect": {
            "property": "view.showRulers"
          },
          "priority": "P2"
        },
        {
          "id": "gridSize",
          "labelAr": "حجم الشبكة",
          "type": "range",
          "min": 2,
          "max": 200,
          "step": 1,
          "default": 10,
          "appliesTo": "edit",
          "effect": {
            "property": "view.grid",
            "unit": "px"
          },
          "priority": "P2"
        }
      ]
    },
    "vector/node": {
      "id": "node",
      "lab": "vector",
      "labelAr": "تحرير النقاط",
      "type": "tool",
      "category": "edit",
      "options": [
        {
          "id": "snap",
          "labelAr": "الالتصاق بالشبكة",
          "type": "toggle",
          "default": false,
          "appliesTo": "edit",
          "effect": {
            "property": "view.snapGrid"
          },
          "priority": "P2"
        }
      ]
    },
    "vector/pen": {
      "id": "pen",
      "lab": "vector",
      "labelAr": "قلم بيزيه",
      "type": "tool",
      "category": "fill",
      "options": [
        {
          "id": "fillOn",
          "labelAr": "تعبئة المسار",
          "type": "toggle",
          "default": false,
          "appliesTo": "fill",
          "effect": {
            "property": "element.fill.type"
          },
          "priority": "P1"
        },
        {
          "id": "fillColor",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#a8481c",
          "appliesTo": "fill",
          "effect": {
            "property": "element.fill.color"
          },
          "priority": "P0"
        },
        {
          "id": "fillOpacity",
          "labelAr": "عتامة التعبئة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "fill",
          "effect": {
            "property": "element.fill.opacity",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "strokeColor",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#14181c",
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.color"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 0.5,
          "default": 2,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.width",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "strokeOpacity",
          "labelAr": "عتامة الحد",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.opacity",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "strokeCap",
          "labelAr": "نهاية الطرف",
          "type": "select",
          "default": "butt",
          "options": [
            {
              "value": "butt",
              "labelAr": "مسطح"
            },
            {
              "value": "round",
              "labelAr": "دائري"
            },
            {
              "value": "square",
              "labelAr": "مربع"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.cap"
          },
          "priority": "P1"
        },
        {
          "id": "strokeJoin",
          "labelAr": "زاوية الوصل",
          "type": "select",
          "default": "miter",
          "options": [
            {
              "value": "miter",
              "labelAr": "حاد"
            },
            {
              "value": "round",
              "labelAr": "دائري"
            },
            {
              "value": "bevel",
              "labelAr": "مشطوف"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.join"
          },
          "priority": "P1"
        },
        {
          "id": "strokeDash",
          "labelAr": "نمط الشرطات",
          "type": "select",
          "default": "none",
          "options": [
            {
              "value": "none",
              "labelAr": "متصل"
            },
            {
              "value": "2,6",
              "labelAr": "منقط"
            },
            {
              "value": "10,6",
              "labelAr": "شرط"
            },
            {
              "value": "12,4,2,4",
              "labelAr": "نقطة-شرطة"
            },
            {
              "value": "1,3",
              "labelAr": "دقيق"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.dash"
          },
          "priority": "P1"
        }
      ]
    },
    "vector/pencil": {
      "id": "pencil",
      "lab": "vector",
      "labelAr": "قلم رصاص",
      "type": "tool",
      "category": "stroke",
      "options": [
        {
          "id": "pencilSize",
          "labelAr": "سُمك القلم",
          "type": "range",
          "min": 1,
          "max": 60,
          "step": 1,
          "default": 2,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.width",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "pencilSmooth",
          "labelAr": "تنعيم القلم",
          "type": "range",
          "min": 0,
          "max": 10,
          "step": 1,
          "default": 2,
          "appliesTo": "edit",
          "effect": {
            "property": "tool.pencilSmooth"
          },
          "priority": "P2"
        },
        {
          "id": "strokeColor",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#14181c",
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.color"
          },
          "priority": "P0"
        },
        {
          "id": "strokeOpacity",
          "labelAr": "عتامة الحد",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.opacity",
            "unit": "%"
          },
          "priority": "P2"
        }
      ]
    },
    "vector/rect": {
      "id": "rect",
      "lab": "vector",
      "labelAr": "مستطيل",
      "type": "tool",
      "category": "fill",
      "options": [
        {
          "id": "fillColor",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#a8481c",
          "appliesTo": "fill",
          "effect": {
            "property": "element.fill.color"
          },
          "priority": "P0"
        },
        {
          "id": "fillOpacity",
          "labelAr": "عتامة التعبئة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "fill",
          "effect": {
            "property": "element.fill.opacity",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "strokeColor",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#14181c",
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.color"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 0.5,
          "default": 2,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.width",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "strokeOpacity",
          "labelAr": "عتامة الحد",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.opacity",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "strokeCap",
          "labelAr": "نهاية الطرف",
          "type": "select",
          "default": "butt",
          "options": [
            {
              "value": "butt",
              "labelAr": "مسطح"
            },
            {
              "value": "round",
              "labelAr": "دائري"
            },
            {
              "value": "square",
              "labelAr": "مربع"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.cap"
          },
          "priority": "P1"
        },
        {
          "id": "strokeJoin",
          "labelAr": "زاوية الوصل",
          "type": "select",
          "default": "miter",
          "options": [
            {
              "value": "miter",
              "labelAr": "حاد"
            },
            {
              "value": "round",
              "labelAr": "دائري"
            },
            {
              "value": "bevel",
              "labelAr": "مشطوف"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.join"
          },
          "priority": "P1"
        },
        {
          "id": "strokeDash",
          "labelAr": "نمط الشرطات",
          "type": "select",
          "default": "none",
          "options": [
            {
              "value": "none",
              "labelAr": "متصل"
            },
            {
              "value": "2,6",
              "labelAr": "منقط"
            },
            {
              "value": "10,6",
              "labelAr": "شرط"
            },
            {
              "value": "12,4,2,4",
              "labelAr": "نقطة-شرطة"
            },
            {
              "value": "1,3",
              "labelAr": "دقيق"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.dash"
          },
          "priority": "P1"
        },
        {
          "id": "cornerRadius",
          "labelAr": "استدارة الزوايا",
          "type": "range",
          "min": 0,
          "max": 400,
          "step": 1,
          "default": 0,
          "appliesTo": "geometry",
          "effect": {
            "property": "element.rx",
            "unit": "px"
          },
          "priority": "P0"
        }
      ]
    },
    "vector/roundrect": {
      "id": "roundrect",
      "lab": "vector",
      "labelAr": "مستطيل مستدير",
      "type": "tool",
      "category": "fill",
      "options": [
        {
          "id": "fillColor",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#a8481c",
          "appliesTo": "fill",
          "effect": {
            "property": "element.fill.color"
          },
          "priority": "P0"
        },
        {
          "id": "fillOpacity",
          "labelAr": "عتامة التعبئة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "fill",
          "effect": {
            "property": "element.fill.opacity",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "strokeColor",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#14181c",
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.color"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 0.5,
          "default": 2,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.width",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "strokeOpacity",
          "labelAr": "عتامة الحد",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.opacity",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "strokeCap",
          "labelAr": "نهاية الطرف",
          "type": "select",
          "default": "butt",
          "options": [
            {
              "value": "butt",
              "labelAr": "مسطح"
            },
            {
              "value": "round",
              "labelAr": "دائري"
            },
            {
              "value": "square",
              "labelAr": "مربع"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.cap"
          },
          "priority": "P1"
        },
        {
          "id": "strokeJoin",
          "labelAr": "زاوية الوصل",
          "type": "select",
          "default": "miter",
          "options": [
            {
              "value": "miter",
              "labelAr": "حاد"
            },
            {
              "value": "round",
              "labelAr": "دائري"
            },
            {
              "value": "bevel",
              "labelAr": "مشطوف"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.join"
          },
          "priority": "P1"
        },
        {
          "id": "strokeDash",
          "labelAr": "نمط الشرطات",
          "type": "select",
          "default": "none",
          "options": [
            {
              "value": "none",
              "labelAr": "متصل"
            },
            {
              "value": "2,6",
              "labelAr": "منقط"
            },
            {
              "value": "10,6",
              "labelAr": "شرط"
            },
            {
              "value": "12,4,2,4",
              "labelAr": "نقطة-شرطة"
            },
            {
              "value": "1,3",
              "labelAr": "دقيق"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.dash"
          },
          "priority": "P1"
        },
        {
          "id": "cornerRadius",
          "labelAr": "استدارة الزوايا",
          "type": "range",
          "min": 0,
          "max": 400,
          "step": 1,
          "default": 18,
          "appliesTo": "geometry",
          "effect": {
            "property": "element.rx",
            "unit": "px"
          },
          "priority": "P0"
        }
      ]
    },
    "vector/ellipse": {
      "id": "ellipse",
      "lab": "vector",
      "labelAr": "دائرة/قطع ناقص",
      "type": "tool",
      "category": "fill",
      "options": [
        {
          "id": "fillColor",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#a8481c",
          "appliesTo": "fill",
          "effect": {
            "property": "element.fill.color"
          },
          "priority": "P0"
        },
        {
          "id": "fillOpacity",
          "labelAr": "عتامة التعبئة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "fill",
          "effect": {
            "property": "element.fill.opacity",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "strokeColor",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#14181c",
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.color"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 0.5,
          "default": 2,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.width",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "strokeOpacity",
          "labelAr": "عتامة الحد",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.opacity",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "strokeDash",
          "labelAr": "نمط الشرطات",
          "type": "select",
          "default": "none",
          "options": [
            {
              "value": "none",
              "labelAr": "متصل"
            },
            {
              "value": "2,6",
              "labelAr": "منقط"
            },
            {
              "value": "10,6",
              "labelAr": "شرط"
            },
            {
              "value": "12,4,2,4",
              "labelAr": "نقطة-شرطة"
            },
            {
              "value": "1,3",
              "labelAr": "دقيق"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.dash"
          },
          "priority": "P1"
        }
      ]
    },
    "vector/polygon": {
      "id": "polygon",
      "lab": "vector",
      "labelAr": "مضلع",
      "type": "tool",
      "category": "fill",
      "options": [
        {
          "id": "fillColor",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#a8481c",
          "appliesTo": "fill",
          "effect": {
            "property": "element.fill.color"
          },
          "priority": "P0"
        },
        {
          "id": "fillOpacity",
          "labelAr": "عتامة التعبئة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "fill",
          "effect": {
            "property": "element.fill.opacity",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "strokeColor",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#14181c",
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.color"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 0.5,
          "default": 2,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.width",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "strokeOpacity",
          "labelAr": "عتامة الحد",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.opacity",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "strokeJoin",
          "labelAr": "زاوية الوصل",
          "type": "select",
          "default": "miter",
          "options": [
            {
              "value": "miter",
              "labelAr": "حاد"
            },
            {
              "value": "round",
              "labelAr": "دائري"
            },
            {
              "value": "bevel",
              "labelAr": "مشطوف"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.join"
          },
          "priority": "P1"
        },
        {
          "id": "sides",
          "labelAr": "عدد الأضلاع",
          "type": "range",
          "min": 3,
          "max": 64,
          "step": 1,
          "default": 6,
          "appliesTo": "geometry",
          "effect": {
            "property": "element.sides"
          },
          "priority": "P0"
        },
        {
          "id": "rotation",
          "labelAr": "دوران الشكل",
          "type": "range",
          "min": -180,
          "max": 180,
          "step": 1,
          "default": 0,
          "appliesTo": "geometry",
          "effect": {
            "property": "element.sa",
            "unit": "°"
          },
          "priority": "P1"
        }
      ]
    },
    "vector/star": {
      "id": "star",
      "lab": "vector",
      "labelAr": "نجمة",
      "type": "tool",
      "category": "fill",
      "options": [
        {
          "id": "fillColor",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#a8481c",
          "appliesTo": "fill",
          "effect": {
            "property": "element.fill.color"
          },
          "priority": "P0"
        },
        {
          "id": "fillOpacity",
          "labelAr": "عتامة التعبئة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "fill",
          "effect": {
            "property": "element.fill.opacity",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "strokeColor",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#14181c",
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.color"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 0.5,
          "default": 2,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.width",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "strokeOpacity",
          "labelAr": "عتامة الحد",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.opacity",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "strokeJoin",
          "labelAr": "زاوية الوصل",
          "type": "select",
          "default": "miter",
          "options": [
            {
              "value": "miter",
              "labelAr": "حاد"
            },
            {
              "value": "round",
              "labelAr": "دائري"
            },
            {
              "value": "bevel",
              "labelAr": "مشطوف"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.join"
          },
          "priority": "P1"
        },
        {
          "id": "points",
          "labelAr": "عدد الرؤوس",
          "type": "range",
          "min": 3,
          "max": 64,
          "step": 1,
          "default": 5,
          "appliesTo": "geometry",
          "effect": {
            "property": "element.points"
          },
          "priority": "P0"
        },
        {
          "id": "innerRadius",
          "labelAr": "العمق الداخلي (النواة)",
          "type": "range",
          "min": 5,
          "max": 95,
          "step": 1,
          "default": 45,
          "appliesTo": "geometry",
          "effect": {
            "property": "element.inner",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "rotation",
          "labelAr": "دوران الشكل",
          "type": "range",
          "min": -180,
          "max": 180,
          "step": 1,
          "default": 0,
          "appliesTo": "geometry",
          "effect": {
            "property": "element.sa",
            "unit": "°"
          },
          "priority": "P1"
        }
      ]
    },
    "vector/triangle": {
      "id": "triangle",
      "lab": "vector",
      "labelAr": "مثلث",
      "type": "tool",
      "category": "fill",
      "options": [
        {
          "id": "fillColor",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#a8481c",
          "appliesTo": "fill",
          "effect": {
            "property": "element.fill.color"
          },
          "priority": "P0"
        },
        {
          "id": "fillOpacity",
          "labelAr": "عتامة التعبئة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "fill",
          "effect": {
            "property": "element.fill.opacity",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "strokeColor",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#14181c",
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.color"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 0.5,
          "default": 2,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.width",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "strokeOpacity",
          "labelAr": "عتامة الحد",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.opacity",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "strokeJoin",
          "labelAr": "زاوية الوصل",
          "type": "select",
          "default": "miter",
          "options": [
            {
              "value": "miter",
              "labelAr": "حاد"
            },
            {
              "value": "round",
              "labelAr": "دائري"
            },
            {
              "value": "bevel",
              "labelAr": "مشطوف"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.join"
          },
          "priority": "P1"
        },
        {
          "id": "sides",
          "labelAr": "عدد الأضلاع",
          "type": "range",
          "min": 3,
          "max": 64,
          "step": 1,
          "default": 3,
          "appliesTo": "geometry",
          "effect": {
            "property": "element.sides"
          },
          "priority": "P0"
        },
        {
          "id": "rotation",
          "labelAr": "دوران الشكل",
          "type": "range",
          "min": -180,
          "max": 180,
          "step": 1,
          "default": 0,
          "appliesTo": "geometry",
          "effect": {
            "property": "element.sa",
            "unit": "°"
          },
          "priority": "P1"
        }
      ]
    },
    "vector/line": {
      "id": "line",
      "lab": "vector",
      "labelAr": "خط",
      "type": "tool",
      "category": "stroke",
      "options": [
        {
          "id": "strokeColor",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#14181c",
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.color"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 0.5,
          "default": 2,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.width",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "strokeOpacity",
          "labelAr": "عتامة الحد",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.opacity",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "strokeCap",
          "labelAr": "نهاية الطرف",
          "type": "select",
          "default": "butt",
          "options": [
            {
              "value": "butt",
              "labelAr": "مسطح"
            },
            {
              "value": "round",
              "labelAr": "دائري"
            },
            {
              "value": "square",
              "labelAr": "مربع"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.cap"
          },
          "priority": "P1"
        },
        {
          "id": "strokeJoin",
          "labelAr": "زاوية الوصل",
          "type": "select",
          "default": "miter",
          "options": [
            {
              "value": "miter",
              "labelAr": "حاد"
            },
            {
              "value": "round",
              "labelAr": "دائري"
            },
            {
              "value": "bevel",
              "labelAr": "مشطوف"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.join"
          },
          "priority": "P1"
        },
        {
          "id": "strokeDash",
          "labelAr": "نمط الشرطات",
          "type": "select",
          "default": "none",
          "options": [
            {
              "value": "none",
              "labelAr": "متصل"
            },
            {
              "value": "2,6",
              "labelAr": "منقط"
            },
            {
              "value": "10,6",
              "labelAr": "شرط"
            },
            {
              "value": "12,4,2,4",
              "labelAr": "نقطة-شرطة"
            },
            {
              "value": "1,3",
              "labelAr": "دقيق"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.dash"
          },
          "priority": "P1"
        }
      ]
    },
    "vector/polyline": {
      "id": "polyline",
      "lab": "vector",
      "labelAr": "خط متعدد",
      "type": "tool",
      "category": "stroke",
      "options": [
        {
          "id": "strokeColor",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#14181c",
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.color"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 0.5,
          "default": 2,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.width",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "strokeOpacity",
          "labelAr": "عتامة الحد",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.opacity",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "strokeCap",
          "labelAr": "نهاية الطرف",
          "type": "select",
          "default": "butt",
          "options": [
            {
              "value": "butt",
              "labelAr": "مسطح"
            },
            {
              "value": "round",
              "labelAr": "دائري"
            },
            {
              "value": "square",
              "labelAr": "مربع"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.cap"
          },
          "priority": "P1"
        },
        {
          "id": "strokeJoin",
          "labelAr": "زاوية الوصل",
          "type": "select",
          "default": "miter",
          "options": [
            {
              "value": "miter",
              "labelAr": "حاد"
            },
            {
              "value": "round",
              "labelAr": "دائري"
            },
            {
              "value": "bevel",
              "labelAr": "مشطوف"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.join"
          },
          "priority": "P1"
        },
        {
          "id": "strokeDash",
          "labelAr": "نمط الشرطات",
          "type": "select",
          "default": "none",
          "options": [
            {
              "value": "none",
              "labelAr": "متصل"
            },
            {
              "value": "2,6",
              "labelAr": "منقط"
            },
            {
              "value": "10,6",
              "labelAr": "شرط"
            },
            {
              "value": "12,4,2,4",
              "labelAr": "نقطة-شرطة"
            },
            {
              "value": "1,3",
              "labelAr": "دقيق"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.dash"
          },
          "priority": "P1"
        }
      ]
    },
    "vector/arc": {
      "id": "arc",
      "lab": "vector",
      "labelAr": "قوس",
      "type": "tool",
      "category": "stroke",
      "options": [
        {
          "id": "strokeColor",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#14181c",
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.color"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 0.5,
          "default": 2,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.width",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "strokeOpacity",
          "labelAr": "عتامة الحد",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.opacity",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "strokeCap",
          "labelAr": "نهاية الطرف",
          "type": "select",
          "default": "butt",
          "options": [
            {
              "value": "butt",
              "labelAr": "مسطح"
            },
            {
              "value": "round",
              "labelAr": "دائري"
            },
            {
              "value": "square",
              "labelAr": "مربع"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.cap"
          },
          "priority": "P1"
        },
        {
          "id": "startAngle",
          "labelAr": "زاوية بداية القوس",
          "type": "range",
          "min": -360,
          "max": 360,
          "step": 1,
          "default": -90,
          "appliesTo": "geometry",
          "effect": {
            "property": "element.a0",
            "unit": "°"
          },
          "priority": "P1"
        },
        {
          "id": "endAngle",
          "labelAr": "زاوية نهاية القوس",
          "type": "range",
          "min": -360,
          "max": 360,
          "step": 1,
          "default": 90,
          "appliesTo": "geometry",
          "effect": {
            "property": "element.a1",
            "unit": "°"
          },
          "priority": "P1"
        }
      ]
    },
    "vector/spiral": {
      "id": "spiral",
      "lab": "vector",
      "labelAr": "لولب",
      "type": "tool",
      "category": "stroke",
      "options": [
        {
          "id": "strokeColor",
          "labelAr": "لون الحد",
          "type": "color",
          "default": "#14181c",
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.color"
          },
          "priority": "P0"
        },
        {
          "id": "strokeWidth",
          "labelAr": "سُمك الحد",
          "type": "range",
          "min": 0,
          "max": 200,
          "step": 0.5,
          "default": 2,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.width",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "strokeOpacity",
          "labelAr": "عتامة الحد",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.opacity",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "strokeCap",
          "labelAr": "نهاية الطرف",
          "type": "select",
          "default": "butt",
          "options": [
            {
              "value": "butt",
              "labelAr": "مسطح"
            },
            {
              "value": "round",
              "labelAr": "دائري"
            },
            {
              "value": "square",
              "labelAr": "مربع"
            }
          ],
          "appliesTo": "stroke",
          "effect": {
            "property": "element.stroke.cap"
          },
          "priority": "P1"
        },
        {
          "id": "turns",
          "labelAr": "عدد لفّات اللولب",
          "type": "range",
          "min": 0.5,
          "max": 24,
          "step": 0.5,
          "default": 3,
          "appliesTo": "geometry",
          "effect": {
            "property": "element.turns"
          },
          "priority": "P1"
        }
      ]
    },
    "vector/text": {
      "id": "text",
      "lab": "vector",
      "labelAr": "نص",
      "type": "tool",
      "category": "fill",
      "options": [
        {
          "id": "fillColor",
          "labelAr": "لون التعبئة",
          "type": "color",
          "default": "#14181c",
          "appliesTo": "fill",
          "effect": {
            "property": "element.fill.color"
          },
          "priority": "P0"
        },
        {
          "id": "opacity",
          "labelAr": "العتامة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "fill",
          "effect": {
            "property": "element.opacity",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "textFont",
          "labelAr": "الخط",
          "type": "select",
          "default": "IBM Plex Sans Arabic",
          "options": [
            {
              "value": "IBM Plex Sans Arabic",
              "labelAr": "IBM Plex Sans Arabic"
            },
            {
              "value": "Plex AR Fallback",
              "labelAr": "Plex AR Fallback"
            },
            {
              "value": "Amiri",
              "labelAr": "Amiri"
            },
            {
              "value": "Noto Naskh Arabic",
              "labelAr": "Noto Naskh"
            },
            {
              "value": "Scheherazade New",
              "labelAr": "Scheherazade"
            },
            {
              "value": "system-ui",
              "labelAr": "النظام"
            }
          ],
          "appliesTo": "text",
          "effect": {
            "property": "element.font"
          },
          "priority": "P1"
        },
        {
          "id": "textSize",
          "labelAr": "حجم الخط",
          "type": "range",
          "min": 4,
          "max": 800,
          "step": 1,
          "default": 32,
          "appliesTo": "text",
          "effect": {
            "property": "element.size",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "textWeight",
          "labelAr": "سُمك الخط",
          "type": "select",
          "default": "400",
          "options": [
            {
              "value": "400",
              "labelAr": "عادي 400"
            },
            {
              "value": "500",
              "labelAr": "متوسط 500"
            },
            {
              "value": "600",
              "labelAr": "نصف عريض 600"
            },
            {
              "value": "700",
              "labelAr": "عريض 700"
            }
          ],
          "appliesTo": "text",
          "effect": {
            "property": "element.weight"
          },
          "priority": "P1"
        },
        {
          "id": "textSpacing",
          "labelAr": "تباعد الحروف",
          "type": "range",
          "min": -10,
          "max": 60,
          "step": 0.5,
          "default": 0,
          "appliesTo": "text",
          "effect": {
            "property": "element.spacing",
            "unit": "px"
          },
          "priority": "P1"
        },
        {
          "id": "lineHeight",
          "labelAr": "ارتفاع السطر",
          "type": "range",
          "min": 0.6,
          "max": 4,
          "step": 0.05,
          "default": 1.3,
          "appliesTo": "text",
          "effect": {
            "property": "element.lh"
          },
          "priority": "P2"
        },
        {
          "id": "textAlign",
          "labelAr": "محاذاة النص",
          "type": "select",
          "default": "right",
          "options": [
            {
              "value": "right",
              "labelAr": "يمين"
            },
            {
              "value": "center",
              "labelAr": "وسط"
            },
            {
              "value": "left",
              "labelAr": "يسار"
            }
          ],
          "appliesTo": "text",
          "effect": {
            "property": "element.align"
          },
          "priority": "P1"
        }
      ]
    },
    "vector/image": {
      "id": "image",
      "lab": "vector",
      "labelAr": "صورة",
      "type": "tool",
      "category": "fill",
      "options": [
        {
          "id": "opacity",
          "labelAr": "العتامة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "fill",
          "effect": {
            "property": "element.opacity",
            "unit": "%"
          },
          "priority": "P1"
        }
      ]
    },
    "vector/measure": {
      "id": "measure",
      "lab": "vector",
      "labelAr": "قياس",
      "type": "tool",
      "category": "edit",
      "options": [
        {
          "id": "snap",
          "labelAr": "الالتصاق بالشبكة",
          "type": "toggle",
          "default": false,
          "appliesTo": "edit",
          "effect": {
            "property": "view.snapGrid"
          },
          "priority": "P2"
        }
      ]
    },
    "vector/eyedropper": {
      "id": "eyedropper",
      "lab": "vector",
      "labelAr": "قطارة لون",
      "type": "tool",
      "category": "edit",
      "options": [
        {
          "id": "dropperTarget",
          "labelAr": "القطارة تغيّر",
          "type": "select",
          "default": "fill",
          "options": [
            {
              "value": "fill",
              "labelAr": "التعبئة"
            },
            {
              "value": "stroke",
              "labelAr": "الحد"
            },
            {
              "value": "both",
              "labelAr": "التعبئة والحد"
            }
          ],
          "appliesTo": "edit",
          "effect": {
            "property": "tool.dropperTarget"
          },
          "priority": "P1"
        }
      ]
    },
    "vector/hand": {
      "id": "hand",
      "lab": "vector",
      "labelAr": "تحريك العرض",
      "type": "tool",
      "category": "edit",
      "options": [
        {
          "id": "grid",
          "labelAr": "عرض الشبكة",
          "type": "toggle",
          "default": true,
          "appliesTo": "edit",
          "effect": {
            "property": "view.showGrid"
          },
          "priority": "P2"
        },
        {
          "id": "rulers",
          "labelAr": "عرض المساطر",
          "type": "toggle",
          "default": true,
          "appliesTo": "edit",
          "effect": {
            "property": "view.showRulers"
          },
          "priority": "P2"
        },
        {
          "id": "snap",
          "labelAr": "الالتصاق بالشبكة",
          "type": "toggle",
          "default": false,
          "appliesTo": "edit",
          "effect": {
            "property": "view.snapGrid"
          },
          "priority": "P2"
        }
      ]
    },
    "video/add": {
      "id": "add",
      "lab": "video",
      "labelAr": "إضافة ملفات فيديو أو صور أو صوت",
      "type": "tool",
      "category": "timing",
      "options": [
        {
          "id": "duration",
          "labelAr": "مدة الصورة المضافة",
          "type": "range",
          "min": 0.5,
          "max": 60,
          "step": 0.5,
          "default": 4,
          "appliesTo": "timing",
          "effect": {
            "property": "clip.imageDur",
            "unit": "s"
          },
          "priority": "P0"
        },
        {
          "id": "fit",
          "labelAr": "الملاءمة",
          "type": "select",
          "default": "contain",
          "options": [
            {
              "value": "contain",
              "labelAr": "كامل داخل الإطار"
            },
            {
              "value": "cover",
              "labelAr": "يملأ الإطار"
            }
          ],
          "appliesTo": "picture",
          "effect": {
            "property": "clip.fit"
          },
          "priority": "P0"
        },
        {
          "id": "speed",
          "labelAr": "السرعة",
          "type": "range",
          "min": 0.25,
          "max": 2,
          "step": 0.05,
          "default": 1,
          "appliesTo": "timing",
          "effect": {
            "property": "clip.speed",
            "unit": "x"
          },
          "priority": "P1"
        },
        {
          "id": "volume",
          "labelAr": "الصوت",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "audio",
          "effect": {
            "property": "clip.volume",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "transIn",
          "labelAr": "الظهور",
          "type": "select",
          "default": "none",
          "options": [
            {
              "value": "none",
              "labelAr": "بلا"
            },
            {
              "value": "fade",
              "labelAr": "تلاشٍ"
            },
            {
              "value": "slide",
              "labelAr": "انزلاق"
            },
            {
              "value": "wipe",
              "labelAr": "مسح"
            },
            {
              "value": "zoom",
              "labelAr": "تكبير"
            }
          ],
          "appliesTo": "timing",
          "effect": {
            "property": "clip.tin.type"
          },
          "priority": "P1"
        },
        {
          "id": "transOut",
          "labelAr": "الاختفاء",
          "type": "select",
          "default": "none",
          "options": [
            {
              "value": "none",
              "labelAr": "بلا"
            },
            {
              "value": "fade",
              "labelAr": "تلاشٍ"
            },
            {
              "value": "slide",
              "labelAr": "انزلاق"
            },
            {
              "value": "wipe",
              "labelAr": "مسح"
            },
            {
              "value": "zoom",
              "labelAr": "تكبير"
            }
          ],
          "appliesTo": "timing",
          "effect": {
            "property": "clip.tout.type"
          },
          "priority": "P1"
        },
        {
          "id": "transDur",
          "labelAr": "مدة الانتقال",
          "type": "range",
          "min": 0.1,
          "max": 5,
          "step": 0.1,
          "default": 0.5,
          "appliesTo": "timing",
          "effect": {
            "property": "clip.tin.dur",
            "unit": "s"
          },
          "priority": "P2"
        }
      ]
    },
    "video/text": {
      "id": "text",
      "lab": "video",
      "labelAr": "إضافة نص",
      "type": "tool",
      "category": "text",
      "options": [
        {
          "id": "textSize",
          "labelAr": "حجم النص",
          "type": "range",
          "min": 12,
          "max": 400,
          "step": 1,
          "default": 64,
          "appliesTo": "text",
          "effect": {
            "property": "clip.text.size",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "textColor",
          "labelAr": "لون النص",
          "type": "color",
          "default": "#ffffff",
          "appliesTo": "text",
          "effect": {
            "property": "clip.text.color"
          },
          "priority": "P0"
        },
        {
          "id": "textFont",
          "labelAr": "خط النص",
          "type": "select",
          "default": "ui",
          "options": [
            {
              "value": "ui",
              "labelAr": "الافتراضي"
            },
            {
              "value": "sans",
              "labelAr": "بسيط"
            },
            {
              "value": "arial",
              "labelAr": "أريال"
            },
            {
              "value": "serif",
              "labelAr": "أميري"
            },
            {
              "value": "mono",
              "labelAr": "أحادي"
            }
          ],
          "appliesTo": "text",
          "effect": {
            "property": "clip.text.font"
          },
          "priority": "P1"
        },
        {
          "id": "textWeight",
          "labelAr": "سُمك النص",
          "type": "select",
          "default": "700",
          "options": [
            {
              "value": "400",
              "labelAr": "عادي"
            },
            {
              "value": "600",
              "labelAr": "نصف عريض"
            },
            {
              "value": "700",
              "labelAr": "عريض"
            }
          ],
          "appliesTo": "text",
          "effect": {
            "property": "clip.text.weight"
          },
          "priority": "P1"
        },
        {
          "id": "textAlign",
          "labelAr": "محاذاة النص",
          "type": "select",
          "default": "center",
          "options": [
            {
              "value": "right",
              "labelAr": "يمين"
            },
            {
              "value": "center",
              "labelAr": "وسط"
            },
            {
              "value": "left",
              "labelAr": "يسار"
            }
          ],
          "appliesTo": "text",
          "effect": {
            "property": "clip.text.align"
          },
          "priority": "P1"
        },
        {
          "id": "textBg",
          "labelAr": "خلفية خلف النص",
          "type": "toggle",
          "default": false,
          "appliesTo": "text",
          "effect": {
            "property": "clip.text.bgOn"
          },
          "priority": "P1"
        },
        {
          "id": "textBgColor",
          "labelAr": "لون الخلفية",
          "type": "color",
          "default": "#000000",
          "appliesTo": "text",
          "effect": {
            "property": "clip.text.bg"
          },
          "priority": "P1"
        },
        {
          "id": "textBgOpacity",
          "labelAr": "وضوح الخلفية",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 70,
          "appliesTo": "text",
          "effect": {
            "property": "clip.text.bgA",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "textShadow",
          "labelAr": "ظل خلف النص",
          "type": "toggle",
          "default": true,
          "appliesTo": "text",
          "effect": {
            "property": "clip.text.shadow"
          },
          "priority": "P2"
        },
        {
          "id": "duration",
          "labelAr": "مدة النص",
          "type": "range",
          "min": 0.1,
          "max": 60,
          "step": 0.1,
          "default": 3,
          "appliesTo": "timing",
          "effect": {
            "property": "clip.dur",
            "unit": "s"
          },
          "priority": "P0"
        },
        {
          "id": "textIn",
          "labelAr": "ظهور النص",
          "type": "select",
          "default": "none",
          "options": [
            {
              "value": "none",
              "labelAr": "بلا"
            },
            {
              "value": "fade",
              "labelAr": "تلاشٍ"
            },
            {
              "value": "slide",
              "labelAr": "انزلاق"
            },
            {
              "value": "wipe",
              "labelAr": "مسح"
            },
            {
              "value": "zoom",
              "labelAr": "تكبير"
            }
          ],
          "appliesTo": "timing",
          "effect": {
            "property": "clip.tin.type"
          },
          "priority": "P1"
        },
        {
          "id": "textOut",
          "labelAr": "اختفاء النص",
          "type": "select",
          "default": "none",
          "options": [
            {
              "value": "none",
              "labelAr": "بلا"
            },
            {
              "value": "fade",
              "labelAr": "تلاشٍ"
            },
            {
              "value": "slide",
              "labelAr": "انزلاق"
            },
            {
              "value": "wipe",
              "labelAr": "مسح"
            },
            {
              "value": "zoom",
              "labelAr": "تكبير"
            }
          ],
          "appliesTo": "timing",
          "effect": {
            "property": "clip.tout.type"
          },
          "priority": "P1"
        }
      ]
    },
    "video/subtitle": {
      "id": "subtitle",
      "lab": "video",
      "labelAr": "إضافة ترجمة",
      "type": "tool",
      "category": "subtitle",
      "options": [
        {
          "id": "subSize",
          "labelAr": "حجم الترجمة",
          "type": "range",
          "min": 12,
          "max": 200,
          "step": 1,
          "default": 46,
          "appliesTo": "subtitle",
          "effect": {
            "property": "clip.sub.size",
            "unit": "px"
          },
          "priority": "P0"
        },
        {
          "id": "subFont",
          "labelAr": "خط الترجمة",
          "type": "select",
          "default": "ui",
          "options": [
            {
              "value": "ui",
              "labelAr": "الافتراضي"
            },
            {
              "value": "sans",
              "labelAr": "بسيط"
            },
            {
              "value": "arial",
              "labelAr": "أريال"
            },
            {
              "value": "serif",
              "labelAr": "أميري"
            },
            {
              "value": "mono",
              "labelAr": "أحادي"
            }
          ],
          "appliesTo": "subtitle",
          "effect": {
            "property": "clip.sub.font"
          },
          "priority": "P1"
        },
        {
          "id": "subColor",
          "labelAr": "لون الترجمة",
          "type": "color",
          "default": "#ffffff",
          "appliesTo": "subtitle",
          "effect": {
            "property": "clip.sub.color"
          },
          "priority": "P0"
        },
        {
          "id": "subWeight",
          "labelAr": "سُمك الترجمة",
          "type": "select",
          "default": "600",
          "options": [
            {
              "value": "400",
              "labelAr": "عادي"
            },
            {
              "value": "600",
              "labelAr": "نصف عريض"
            },
            {
              "value": "700",
              "labelAr": "عريض"
            }
          ],
          "appliesTo": "subtitle",
          "effect": {
            "property": "clip.sub.weight"
          },
          "priority": "P1"
        },
        {
          "id": "subAlign",
          "labelAr": "محاذاة الترجمة",
          "type": "select",
          "default": "center",
          "options": [
            {
              "value": "right",
              "labelAr": "يمين"
            },
            {
              "value": "center",
              "labelAr": "وسط"
            },
            {
              "value": "left",
              "labelAr": "يسار"
            }
          ],
          "appliesTo": "subtitle",
          "effect": {
            "property": "clip.sub.align"
          },
          "priority": "P1"
        },
        {
          "id": "subBg",
          "labelAr": "خلفية الترجمة",
          "type": "color",
          "default": "#000000",
          "appliesTo": "subtitle",
          "effect": {
            "property": "clip.sub.bg"
          },
          "priority": "P1"
        },
        {
          "id": "subBgOpacity",
          "labelAr": "وضوح الخلفية",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 60,
          "appliesTo": "subtitle",
          "effect": {
            "property": "clip.sub.bgA",
            "unit": "%"
          },
          "priority": "P2"
        },
        {
          "id": "subShadow",
          "labelAr": "ظل الترجمة",
          "type": "toggle",
          "default": false,
          "appliesTo": "subtitle",
          "effect": {
            "property": "clip.sub.shadow"
          },
          "priority": "P2"
        },
        {
          "id": "subPosition",
          "labelAr": "موضع الترجمة",
          "type": "select",
          "default": "bottom",
          "options": [
            {
              "value": "bottom",
              "labelAr": "أسفل"
            },
            {
              "value": "middle",
              "labelAr": "وسط"
            },
            {
              "value": "top",
              "labelAr": "أعلى"
            }
          ],
          "appliesTo": "subtitle",
          "effect": {
            "property": "clip.sub.pos"
          },
          "priority": "P2"
        },
        {
          "id": "duration",
          "labelAr": "مدة السطر",
          "type": "range",
          "min": 0.1,
          "max": 60,
          "step": 0.1,
          "default": 2,
          "appliesTo": "timing",
          "effect": {
            "property": "clip.dur",
            "unit": "s"
          },
          "priority": "P0"
        }
      ]
    },
    "video/color": {
      "id": "color",
      "lab": "video",
      "labelAr": "إضافة لون",
      "type": "tool",
      "category": "color",
      "options": [
        {
          "id": "colorFill",
          "labelAr": "لون الشريحة",
          "type": "color",
          "default": "#0f6b53",
          "appliesTo": "color",
          "effect": {
            "property": "clip.color"
          },
          "priority": "P0"
        },
        {
          "id": "colorOpacity",
          "labelAr": "العتامة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 100,
          "appliesTo": "color",
          "effect": {
            "property": "clip.opacity",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "duration",
          "labelAr": "مدة الشريحة",
          "type": "range",
          "min": 0.1,
          "max": 60,
          "step": 0.1,
          "default": 3,
          "appliesTo": "timing",
          "effect": {
            "property": "clip.dur",
            "unit": "s"
          },
          "priority": "P0"
        },
        {
          "id": "colorShape",
          "labelAr": "شكل الشريحة",
          "type": "select",
          "default": "full",
          "options": [
            {
              "value": "full",
              "labelAr": "ملء الإطار"
            },
            {
              "value": "rect",
              "labelAr": "مستطيل"
            },
            {
              "value": "ell",
              "labelAr": "دائرة"
            }
          ],
          "appliesTo": "color",
          "effect": {
            "property": "clip.box.type"
          },
          "priority": "P1"
        },
        {
          "id": "colorRadius",
          "labelAr": "تدوير الأركان",
          "type": "range",
          "min": 0,
          "max": 400,
          "step": 1,
          "default": 0,
          "appliesTo": "color",
          "effect": {
            "property": "clip.box.r",
            "unit": "px"
          },
          "priority": "P2"
        },
        {
          "id": "colorGradient",
          "labelAr": "تدرّج إلى لون ثانٍ",
          "type": "toggle",
          "default": false,
          "appliesTo": "color",
          "effect": {
            "property": "clip.box.c2"
          },
          "priority": "P2"
        },
        {
          "id": "colorFill2",
          "labelAr": "اللون الثاني",
          "type": "color",
          "default": "#1565c0",
          "appliesTo": "color",
          "effect": {
            "property": "clip.box.c2"
          },
          "priority": "P2"
        }
      ]
    },
    "video/cut": {
      "id": "cut",
      "lab": "video",
      "labelAr": "تقسيم عند المؤشر",
      "type": "tool",
      "category": "timeline",
      "options": [
        {
          "id": "snap",
          "labelAr": "الالتصاق",
          "type": "toggle",
          "default": true,
          "appliesTo": "timeline",
          "effect": {
            "property": "view.snap"
          },
          "priority": "P2"
        },
        {
          "id": "cutAll",
          "labelAr": "قسّم كل المسارات",
          "type": "toggle",
          "default": false,
          "appliesTo": "timeline",
          "effect": {
            "property": "view.cutAll"
          },
          "priority": "P2"
        }
      ]
    },
    "video/freeze": {
      "id": "freeze",
      "lab": "video",
      "labelAr": "تثبيت الإطار الحالي",
      "type": "tool",
      "category": "timing",
      "options": [
        {
          "id": "freezeDur",
          "labelAr": "مدة التثبيت",
          "type": "range",
          "min": 0.5,
          "max": 30,
          "step": 0.5,
          "default": 2,
          "appliesTo": "timing",
          "effect": {
            "property": "clip.freezeDur",
            "unit": "s"
          },
          "priority": "P1"
        }
      ]
    },
    "video/delete": {
      "id": "delete",
      "lab": "video",
      "labelAr": "حذف المقطع",
      "type": "tool",
      "category": "general",
      "options": [
        {
          "id": "deleteMode",
          "labelAr": "طريقة الحذف",
          "type": "select",
          "default": "lift",
          "options": [
            {
              "value": "lift",
              "labelAr": "اترك فراغاً"
            },
            {
              "value": "ripple",
              "labelAr": "اسحب الباقي لملء الفراغ"
            }
          ],
          "appliesTo": "general",
          "effect": {
            "property": "clip.deleteMode"
          },
          "priority": "P1"
        }
      ]
    },
    "3d/add": {
      "id": "add",
      "lab": "3d",
      "labelAr": "إضافة مجسم أو ضوء أو كاميرا",
      "type": "tool",
      "category": "shape",
      "options": [
        {
          "id": "shape",
          "labelAr": "نوع المجسم",
          "type": "select",
          "default": "cube",
          "options": [
            {
              "value": "cube",
              "labelAr": "مكعب"
            },
            {
              "value": "sphere",
              "labelAr": "كرة"
            },
            {
              "value": "cylinder",
              "labelAr": "أسطوانة"
            },
            {
              "value": "cone",
              "labelAr": "مخروط"
            },
            {
              "value": "torus",
              "labelAr": "حلقة"
            },
            {
              "value": "plane",
              "labelAr": "سطح"
            }
          ],
          "appliesTo": "shape",
          "effect": {
            "property": "item.shape"
          },
          "priority": "P0"
        },
        {
          "id": "material",
          "labelAr": "المادة الجاهزة (12)",
          "type": "select",
          "default": "custom",
          "options": [
            {
              "value": "custom",
              "labelAr": "بلاستيك رمادي (افتراضي)"
            },
            {
              "value": "plastic",
              "labelAr": "بلاستيك لامع"
            },
            {
              "value": "matte",
              "labelAr": "مطفي"
            },
            {
              "value": "rubber",
              "labelAr": "مطاط"
            },
            {
              "value": "ceramic",
              "labelAr": "سيراميك"
            },
            {
              "value": "gold",
              "labelAr": "ذهب"
            },
            {
              "value": "silver",
              "labelAr": "فضة"
            },
            {
              "value": "copper",
              "labelAr": "نحاس"
            },
            {
              "value": "iron",
              "labelAr": "حديد خشن"
            },
            {
              "value": "mirror",
              "labelAr": "مرآة"
            },
            {
              "value": "glass",
              "labelAr": "زجاج"
            },
            {
              "value": "tint",
              "labelAr": "زجاج ملوّن"
            },
            {
              "value": "neon",
              "labelAr": "نيون"
            }
          ],
          "appliesTo": "style",
          "effect": {
            "property": "item.material"
          },
          "priority": "P1"
        },
        {
          "id": "color",
          "labelAr": "اللون",
          "type": "color",
          "default": "#c9cdc9",
          "appliesTo": "style",
          "effect": {
            "property": "item.color"
          },
          "priority": "P0"
        },
        {
          "id": "rough",
          "labelAr": "الخشونة",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 45,
          "appliesTo": "style",
          "effect": {
            "property": "item.rough",
            "unit": "%"
          },
          "priority": "P0"
        },
        {
          "id": "metal",
          "labelAr": "المعدنية",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 0,
          "appliesTo": "style",
          "effect": {
            "property": "item.metal",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "glow",
          "labelAr": "الإضاءة الذاتية (التوهج)",
          "type": "range",
          "min": 0,
          "max": 100,
          "step": 1,
          "default": 0,
          "appliesTo": "effect",
          "effect": {
            "property": "item.emit",
            "unit": "%"
          },
          "priority": "P1"
        },
        {
          "id": "lightPower",
          "labelAr": "قوة الضوء المضاف (0 تلقائي)",
          "type": "range",
          "min": 0,
          "max": 5000,
          "step": 10,
          "default": 0,
          "appliesTo": "effect",
          "effect": {
            "property": "item.power"
          },
          "priority": "P2"
        }
      ]
    },
    "3d/move": {
      "id": "move",
      "lab": "3d",
      "labelAr": "تحريك",
      "type": "tool",
      "category": "transform",
      "options": [
        {
          "id": "axis",
          "labelAr": "المحور",
          "type": "select",
          "default": "all",
          "options": [
            {
              "value": "all",
              "labelAr": "كل الاتجاهات"
            },
            {
              "value": "x",
              "labelAr": "X"
            },
            {
              "value": "y",
              "labelAr": "Y"
            },
            {
              "value": "z",
              "labelAr": "Z"
            }
          ],
          "appliesTo": "transform",
          "effect": {
            "property": "tool.transform.axis"
          },
          "priority": "P0"
        },
        {
          "id": "moveStep",
          "labelAr": "خطوة التحريك",
          "type": "range",
          "min": 0.05,
          "max": 5,
          "step": 0.05,
          "default": 0.25,
          "appliesTo": "transform",
          "effect": {
            "property": "tool.move.step",
            "unit": "m"
          },
          "priority": "P0"
        },
        {
          "id": "axisLock",
          "labelAr": "قفل على المحور المحدد",
          "type": "toggle",
          "default": false,
          "appliesTo": "transform",
          "effect": {
            "property": "tool.transform.lockAxis"
          },
          "priority": "P1"
        },
        {
          "id": "moveRatio",
          "labelAr": "نسبة الحركة",
          "type": "range",
          "min": 0.1,
          "max": 4,
          "step": 0.1,
          "default": 1,
          "appliesTo": "effect",
          "effect": {
            "property": "tool.move.ratio",
            "unit": "x"
          },
          "priority": "P2"
        }
      ]
    },
    "3d/rotate": {
      "id": "rotate",
      "lab": "3d",
      "labelAr": "تدوير",
      "type": "tool",
      "category": "transform",
      "options": [
        {
          "id": "axis",
          "labelAr": "المحور",
          "type": "select",
          "default": "all",
          "options": [
            {
              "value": "all",
              "labelAr": "كل الاتجاهات"
            },
            {
              "value": "x",
              "labelAr": "X"
            },
            {
              "value": "y",
              "labelAr": "Y"
            },
            {
              "value": "z",
              "labelAr": "Z"
            }
          ],
          "appliesTo": "transform",
          "effect": {
            "property": "tool.transform.axis"
          },
          "priority": "P0"
        },
        {
          "id": "rotStep",
          "labelAr": "خطوة التدوير",
          "type": "range",
          "min": 1,
          "max": 90,
          "step": 1,
          "default": 15,
          "appliesTo": "transform",
          "effect": {
            "property": "tool.rotate.step",
            "unit": "°"
          },
          "priority": "P0"
        },
        {
          "id": "axisLock",
          "labelAr": "قفل على المحور المحدد",
          "type": "toggle",
          "default": false,
          "appliesTo": "transform",
          "effect": {
            "property": "tool.transform.lockAxis"
          },
          "priority": "P1"
        },
        {
          "id": "rotRatio",
          "labelAr": "نسبة التدوير",
          "type": "range",
          "min": 0.1,
          "max": 4,
          "step": 0.1,
          "default": 1,
          "appliesTo": "effect",
          "effect": {
            "property": "tool.rotate.ratio",
            "unit": "x"
          },
          "priority": "P2"
        }
      ]
    },
    "3d/scale": {
      "id": "scale",
      "lab": "3d",
      "labelAr": "تغيير الحجم",
      "type": "tool",
      "category": "transform",
      "options": [
        {
          "id": "axis",
          "labelAr": "المحور",
          "type": "select",
          "default": "all",
          "options": [
            {
              "value": "all",
              "labelAr": "كل الاتجاهات"
            },
            {
              "value": "x",
              "labelAr": "X"
            },
            {
              "value": "y",
              "labelAr": "Y"
            },
            {
              "value": "z",
              "labelAr": "Z"
            }
          ],
          "appliesTo": "transform",
          "effect": {
            "property": "tool.transform.axis"
          },
          "priority": "P0"
        },
        {
          "id": "scaleStep",
          "labelAr": "خطوة الحجم",
          "type": "range",
          "min": 0.05,
          "max": 1,
          "step": 0.05,
          "default": 0.1,
          "appliesTo": "transform",
          "effect": {
            "property": "tool.scale.step",
            "unit": "x"
          },
          "priority": "P0"
        },
        {
          "id": "axisLock",
          "labelAr": "قفل على المحور المحدد",
          "type": "toggle",
          "default": false,
          "appliesTo": "transform",
          "effect": {
            "property": "tool.transform.lockAxis"
          },
          "priority": "P1"
        },
        {
          "id": "scaleRatio",
          "labelAr": "نسبة الحجم",
          "type": "range",
          "min": 0.1,
          "max": 4,
          "step": 0.1,
          "default": 1,
          "appliesTo": "effect",
          "effect": {
            "property": "tool.scale.ratio",
            "unit": "x"
          },
          "priority": "P2"
        }
      ]
    },
    "3d/duplicate": {
      "id": "duplicate",
      "lab": "3d",
      "labelAr": "تكرار العنصر",
      "type": "tool",
      "category": "transform",
      "options": [
        {
          "id": "dupCount",
          "labelAr": "عدد النسخ",
          "type": "range",
          "min": 1,
          "max": 20,
          "step": 1,
          "default": 1,
          "appliesTo": "transform",
          "effect": {
            "property": "dup.count"
          },
          "priority": "P0"
        },
        {
          "id": "dupSpacing",
          "labelAr": "المسافة بين النسخ",
          "type": "range",
          "min": 0,
          "max": 10,
          "step": 0.1,
          "default": 0,
          "appliesTo": "transform",
          "effect": {
            "property": "dup.spacing",
            "unit": "m"
          },
          "priority": "P0"
        },
        {
          "id": "dupRotate",
          "labelAr": "دوران كل نسخة",
          "type": "range",
          "min": -180,
          "max": 180,
          "step": 5,
          "default": 0,
          "appliesTo": "transform",
          "effect": {
            "property": "dup.rotate",
            "unit": "°"
          },
          "priority": "P1"
        },
        {
          "id": "dupScale",
          "labelAr": "مقياس كل نسخة",
          "type": "range",
          "min": 0.5,
          "max": 2,
          "step": 0.05,
          "default": 1,
          "appliesTo": "transform",
          "effect": {
            "property": "dup.scale",
            "unit": "x"
          },
          "priority": "P1"
        }
      ]
    },
    "3d/delete": {
      "id": "delete",
      "lab": "3d",
      "labelAr": "حذف",
      "type": "tool",
      "category": "general",
      "options": [
        {
          "id": "deleteChildren",
          "labelAr": "احذف التابعين معه",
          "type": "toggle",
          "default": false,
          "appliesTo": "general",
          "effect": {
            "property": "delete.withChildren"
          },
          "priority": "P1"
        },
        {
          "id": "deleteLocked",
          "labelAr": "احذف المقفلة أيضاً",
          "type": "toggle",
          "default": false,
          "appliesTo": "general",
          "effect": {
            "property": "delete.includeLocked"
          },
          "priority": "P2"
        },
        {
          "id": "deleteConfirm",
          "labelAr": "اسأل قبل الحذف",
          "type": "toggle",
          "default": false,
          "appliesTo": "general",
          "effect": {
            "property": "delete.confirm"
          },
          "priority": "P2"
        }
      ]
    }
  },
  "toolCount": 100
};
  function listLabs() { return Object.keys(CONTRACT.labs); }
  function tools(lab) {
    var out = [];
    for (var k in CONTRACT.tools) if (CONTRACT.tools[k].lab === lab) out.push(CONTRACT.tools[k]);
    return out;
  }
  function tool(lab, id) { return CONTRACT.tools[lab + '/' + id] || null; }
  function defaults(lab, id) {
    var t = tool(lab, id); if (!t) return null;
    var o = {};
    for (var i = 0; i < t.options.length; i++) o[t.options[i].id] = t.options[i].default;
    return o;
  }
  var api = { contract: CONTRACT, schemaVersion: CONTRACT.schemaVersion, contractVersion: CONTRACT.contractVersion,
              labs: listLabs, tools: tools, tool: tool, defaults: defaults, list: Object.keys(CONTRACT.tools) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.HatoomiLabToolOptions = api;
})(typeof window !== 'undefined' ? window : globalThis);
