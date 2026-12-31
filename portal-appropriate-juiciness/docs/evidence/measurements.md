# 計測結果 (2026-12-30T02:54:23.081Z)

条件: Playwright Chromium headless / 1280×800 / colorScheme dark / 各5回中央値。

S5 計測区間: 機能完了まで。記事詳細 180ms 入室アニメの完了待ちは含めない。
カルーセル方向スライド: `translateX(16px)` に統一（8px は不採用）。

| 指標 | baseline | appropriate | max |
| --- | ---: | ---: | ---: |
| Init | 208ms | 257ms | 452ms |
| S1 | 149ms | 366ms | 740ms |
| S1-scroll 到達 | 画面外 | 252ms | 0ms / 画面内 |
| S2 | 278ms | 372ms | 1081ms |
| S3 年末調整 | 205ms | 303ms | 918ms |
| S3 健康診断 | 306ms | 334ms | 1178ms |
| S3 先週の人事連絡 | 207ms | 271ms | 852ms |
| S4 | 93ms | 203ms | 449ms |
| S5 | 881ms | 1220ms | 3653ms |
| S6-A | 101ms | 189ms | 388ms |
| S6-B | 120ms | 509ms | 1276ms |
| S6-C | — | 33ms | — |

## 読み方

- 同一環境での横並び比較。SCRUM-56 の絶対値（baseline S1 67ms など）より全体的に遅いが、appropriate は baseline 近傍、max より明確に速い。
- appropriate の S1 は初回バナー入場 180ms のあいだ Playwright がクリック安定を待つため、入場完了後に測ると中央値は下がる（参考: 入場待ち後 256ms / 同時再測の baseline 147ms）。
- S5 は機能完了まで。180ms 入室アニメの完了待ちは含めない。
- S6-B の appropriate 中央値 509ms には意図した 350ms 擬似ロードを含む。外れ値 2 回（962ms / 958ms）あり。
- max の緊急ティッカーは現行コードでは sticky ヘッダー内にあるため、1200px スクロール後も画面内に残った。
- バンドル: appropriate JS gzip 95.70 kB / CSS gzip 6.59 kB。baseline 94.45 / 5.19、max 142.17 / 9.29。

## 生データ

```json
{
  "generatedAt": "2026-12-30T02:54:23.081Z",
  "conditions": {
    "viewport": {
      "width": 1280,
      "height": 800
    },
    "colorScheme": "dark",
    "runs": 5,
    "s5IncludesAnimationCompletion": false,
    "carouselTranslateX": "16px"
  },
  "variants": {
    "appropriate": {
      "variant": "appropriate",
      "baseURL": "http://127.0.0.1:4178",
      "scenarios": {
        "init": {
          "name": "Init",
          "samples": [
            339,
            268,
            209,
            257,
            196
          ],
          "median": 257,
          "extras": [
            {
              "ms": 339
            },
            {
              "ms": 268
            },
            {
              "ms": 209
            },
            {
              "ms": 257
            },
            {
              "ms": 196
            }
          ]
        },
        "s1": {
          "name": "S1",
          "samples": [
            306,
            357,
            366,
            417,
            428
          ],
          "median": 366,
          "extras": [
            {
              "ms": 306
            },
            {
              "ms": 357
            },
            {
              "ms": 366
            },
            {
              "ms": 417
            },
            {
              "ms": 428
            }
          ]
        },
        "s1scroll": {
          "name": "S1-scroll",
          "samples": [
            178,
            252,
            270,
            342,
            207
          ],
          "median": 252,
          "extras": [
            {
              "ms": 178,
              "inView": true,
              "box": {
                "x": 0,
                "y": 69,
                "width": 1280,
                "height": 44
              }
            },
            {
              "ms": 252,
              "inView": true,
              "box": {
                "x": 0,
                "y": 68.99949645996094,
                "width": 1280,
                "height": 44
              }
            },
            {
              "ms": 270,
              "inView": true,
              "box": {
                "x": 0,
                "y": 68.91852569580078,
                "width": 1280,
                "height": 44
              }
            },
            {
              "ms": 342,
              "inView": true,
              "box": {
                "x": 0,
                "y": 68.97198486328125,
                "width": 1280,
                "height": 44
              }
            },
            {
              "ms": 207,
              "inView": true,
              "box": {
                "x": 0,
                "y": 69,
                "width": 1280,
                "height": 44
              }
            }
          ]
        },
        "s2": {
          "name": "S2",
          "samples": [
            372,
            453,
            319,
            453,
            328
          ],
          "median": 372,
          "extras": [
            {
              "ms": 372
            },
            {
              "ms": 453
            },
            {
              "ms": 319
            },
            {
              "ms": 453
            },
            {
              "ms": 328
            }
          ]
        },
        "s3YearEnd": {
          "name": "s3YearEnd",
          "samples": [
            253,
            326,
            274,
            303,
            313
          ],
          "median": 303,
          "extras": [
            {
              "ms": 253
            },
            {
              "ms": 326
            },
            {
              "ms": 274
            },
            {
              "ms": 303
            },
            {
              "ms": 313
            }
          ]
        },
        "s3Health": {
          "name": "s3Health",
          "samples": [
            252,
            334,
            329,
            377,
            340
          ],
          "median": 334,
          "extras": [
            {
              "ms": 252
            },
            {
              "ms": 334
            },
            {
              "ms": 329
            },
            {
              "ms": 377
            },
            {
              "ms": 340
            }
          ]
        },
        "s3Hr": {
          "name": "s3Hr",
          "samples": [
            299,
            265,
            286,
            271,
            220
          ],
          "median": 271,
          "extras": [
            {
              "ms": 299
            },
            {
              "ms": 265
            },
            {
              "ms": 286
            },
            {
              "ms": 271
            },
            {
              "ms": 220
            }
          ]
        },
        "s4": {
          "name": "S4",
          "samples": [
            205,
            204,
            118,
            203,
            122
          ],
          "median": 203,
          "extras": [
            {
              "ms": 205
            },
            {
              "ms": 204
            },
            {
              "ms": 118
            },
            {
              "ms": 203
            },
            {
              "ms": 122
            }
          ]
        },
        "s5": {
          "name": "S5",
          "samples": [
            1038,
            1508,
            1286,
            1197,
            1220
          ],
          "median": 1220,
          "extras": [
            {
              "ms": 1038,
              "includesAnimationCompletion": false,
              "note": "S5 は機能完了まで。180ms 入室アニメの完了待ちは含めない。"
            },
            {
              "ms": 1508,
              "includesAnimationCompletion": false,
              "note": "S5 は機能完了まで。180ms 入室アニメの完了待ちは含めない。"
            },
            {
              "ms": 1286,
              "includesAnimationCompletion": false,
              "note": "S5 は機能完了まで。180ms 入室アニメの完了待ちは含めない。"
            },
            {
              "ms": 1197,
              "includesAnimationCompletion": false,
              "note": "S5 は機能完了まで。180ms 入室アニメの完了待ちは含めない。"
            },
            {
              "ms": 1220,
              "includesAnimationCompletion": false,
              "note": "S5 は機能完了まで。180ms 入室アニメの完了待ちは含めない。"
            }
          ]
        },
        "s6a": {
          "name": "S6-A",
          "samples": [
            178,
            189,
            276,
            194,
            128
          ],
          "median": 189,
          "extras": [
            {
              "ms": 178,
              "force": false
            },
            {
              "ms": 189,
              "force": false
            },
            {
              "ms": 276,
              "force": false
            },
            {
              "ms": 194,
              "force": false
            },
            {
              "ms": 128,
              "force": false
            }
          ]
        },
        "s6b": {
          "name": "S6-B",
          "samples": [
            509,
            456,
            448,
            962,
            958
          ],
          "median": 509,
          "extras": [
            {
              "ms": 509,
              "closeMs": 341,
              "intentionalDelayMs": 350
            },
            {
              "ms": 456,
              "closeMs": 272,
              "intentionalDelayMs": 350
            },
            {
              "ms": 448,
              "closeMs": 450,
              "intentionalDelayMs": 350
            },
            {
              "ms": 962,
              "closeMs": 46,
              "intentionalDelayMs": 350
            },
            {
              "ms": 958,
              "closeMs": 95,
              "intentionalDelayMs": 350
            }
          ]
        },
        "s6c": {
          "name": "S6-C",
          "samples": [
            89,
            33,
            21,
            29,
            50
          ],
          "median": 33,
          "extras": [
            {
              "ms": 89,
              "modalCount": 0
            },
            {
              "ms": 33,
              "modalCount": 0
            },
            {
              "ms": 21,
              "modalCount": 0
            },
            {
              "ms": 29,
              "modalCount": 0
            },
            {
              "ms": 50,
              "modalCount": 0
            }
          ]
        }
      },
      "extras": {
        "bannerAfterScroll": {
          "x": 0,
          "y": 69,
          "width": 1280,
          "height": 44
        },
        "infiniteTop": 0,
        "shots": [
          "docs/evidence/screenshots/01-top-initial.png",
          "docs/evidence/screenshots/02-scroll-sticky-banner-urgent-row.png",
          "docs/evidence/screenshots/03-carousel-after-next.png",
          "docs/evidence/screenshots/04-shortcut-cut-in.png",
          "docs/evidence/screenshots/05-shortcut-demo-modal.png",
          "docs/evidence/screenshots/06-urgent-article-detail.png",
          "docs/evidence/screenshots/07-read-compact-banner.png"
        ]
      }
    },
    "baseline": {
      "variant": "baseline",
      "baseURL": "http://127.0.0.1:4176",
      "scenarios": {
        "init": {
          "name": "Init",
          "samples": [
            208,
            169,
            306,
            226,
            197
          ],
          "median": 208,
          "extras": [
            {
              "ms": 208
            },
            {
              "ms": 169
            },
            {
              "ms": 306
            },
            {
              "ms": 226
            },
            {
              "ms": 197
            }
          ]
        },
        "s1": {
          "name": "S1",
          "samples": [
            235,
            193,
            149,
            110,
            149
          ],
          "median": 149,
          "extras": [
            {
              "ms": 235
            },
            {
              "ms": 193
            },
            {
              "ms": 149
            },
            {
              "ms": 110
            },
            {
              "ms": 149
            }
          ]
        },
        "s1scroll": {
          "name": "S1-scroll",
          "samples": [
            0,
            0,
            0,
            0,
            0
          ],
          "median": 0,
          "extras": [
            {
              "ms": 0,
              "inView": false,
              "box": {
                "x": 80,
                "y": -621.703125,
                "width": 1120,
                "height": 76
              },
              "note": "比較用。到達クリックは S1 側で計測"
            },
            {
              "ms": 0,
              "inView": false,
              "box": {
                "x": 80,
                "y": -621.703125,
                "width": 1120,
                "height": 76
              },
              "note": "比較用。到達クリックは S1 側で計測"
            },
            {
              "ms": 0,
              "inView": false,
              "box": {
                "x": 80,
                "y": -621.703125,
                "width": 1120,
                "height": 76
              },
              "note": "比較用。到達クリックは S1 側で計測"
            },
            {
              "ms": 0,
              "inView": false,
              "box": {
                "x": 80,
                "y": -621.703125,
                "width": 1120,
                "height": 76
              },
              "note": "比較用。到達クリックは S1 側で計測"
            },
            {
              "ms": 0,
              "inView": false,
              "box": {
                "x": 80,
                "y": -621.703125,
                "width": 1120,
                "height": 76
              },
              "note": "比較用。到達クリックは S1 側で計測"
            }
          ]
        },
        "s2": {
          "name": "S2",
          "samples": [
            270,
            278,
            433,
            227,
            279
          ],
          "median": 278,
          "extras": [
            {
              "ms": 270
            },
            {
              "ms": 278
            },
            {
              "ms": 433
            },
            {
              "ms": 227
            },
            {
              "ms": 279
            }
          ]
        },
        "s3YearEnd": {
          "name": "s3YearEnd",
          "samples": [
            241,
            275,
            185,
            205,
            203
          ],
          "median": 205,
          "extras": [
            {
              "ms": 241
            },
            {
              "ms": 275
            },
            {
              "ms": 185
            },
            {
              "ms": 205
            },
            {
              "ms": 203
            }
          ]
        },
        "s3Health": {
          "name": "s3Health",
          "samples": [
            306,
            227,
            318,
            217,
            323
          ],
          "median": 306,
          "extras": [
            {
              "ms": 306
            },
            {
              "ms": 227
            },
            {
              "ms": 318
            },
            {
              "ms": 217
            },
            {
              "ms": 323
            }
          ]
        },
        "s3Hr": {
          "name": "s3Hr",
          "samples": [
            229,
            207,
            259,
            163,
            152
          ],
          "median": 207,
          "extras": [
            {
              "ms": 229
            },
            {
              "ms": 207
            },
            {
              "ms": 259
            },
            {
              "ms": 163
            },
            {
              "ms": 152
            }
          ]
        },
        "s4": {
          "name": "S4",
          "samples": [
            94,
            93,
            86,
            127,
            89
          ],
          "median": 93,
          "extras": [
            {
              "ms": 94
            },
            {
              "ms": 93
            },
            {
              "ms": 86
            },
            {
              "ms": 127
            },
            {
              "ms": 89
            }
          ]
        },
        "s5": {
          "name": "S5",
          "samples": [
            885,
            881,
            732,
            600,
            993
          ],
          "median": 881,
          "extras": [
            {
              "ms": 885,
              "includesAnimationCompletion": false,
              "note": "S5 は機能完了まで。180ms 入室アニメの完了待ちは含めない。"
            },
            {
              "ms": 881,
              "includesAnimationCompletion": false,
              "note": "S5 は機能完了まで。180ms 入室アニメの完了待ちは含めない。"
            },
            {
              "ms": 732,
              "includesAnimationCompletion": false,
              "note": "S5 は機能完了まで。180ms 入室アニメの完了待ちは含めない。"
            },
            {
              "ms": 600,
              "includesAnimationCompletion": false,
              "note": "S5 は機能完了まで。180ms 入室アニメの完了待ちは含めない。"
            },
            {
              "ms": 993,
              "includesAnimationCompletion": false,
              "note": "S5 は機能完了まで。180ms 入室アニメの完了待ちは含めない。"
            }
          ]
        },
        "s6a": {
          "name": "S6-A",
          "samples": [
            104,
            101,
            80,
            96,
            129
          ],
          "median": 101,
          "extras": [
            {
              "ms": 104,
              "force": false
            },
            {
              "ms": 101,
              "force": false
            },
            {
              "ms": 80,
              "force": false
            },
            {
              "ms": 96,
              "force": false
            },
            {
              "ms": 129,
              "force": false
            }
          ]
        },
        "s6b": {
          "name": "S6-B",
          "samples": [
            106,
            83,
            120,
            141,
            126
          ],
          "median": 120,
          "extras": [
            {
              "ms": 106,
              "closeMs": 63,
              "intentionalDelayMs": 0
            },
            {
              "ms": 83,
              "closeMs": 59,
              "intentionalDelayMs": 0
            },
            {
              "ms": 120,
              "closeMs": 105,
              "intentionalDelayMs": 0
            },
            {
              "ms": 141,
              "closeMs": 112,
              "intentionalDelayMs": 0
            },
            {
              "ms": 126,
              "closeMs": 54,
              "intentionalDelayMs": 0
            }
          ]
        }
      },
      "extras": null
    },
    "max": {
      "variant": "max",
      "baseURL": "http://127.0.0.1:4173",
      "scenarios": {
        "init": {
          "name": "Init",
          "samples": [
            452,
            277,
            550,
            460,
            414
          ],
          "median": 452,
          "extras": [
            {
              "ms": 452
            },
            {
              "ms": 277
            },
            {
              "ms": 550
            },
            {
              "ms": 460
            },
            {
              "ms": 414
            }
          ]
        },
        "s1": {
          "name": "S1",
          "samples": [
            740,
            962,
            886,
            570,
            585
          ],
          "median": 740,
          "extras": [
            {
              "ms": 740
            },
            {
              "ms": 962
            },
            {
              "ms": 886
            },
            {
              "ms": 570
            },
            {
              "ms": 585
            }
          ]
        },
        "s1scroll": {
          "name": "S1-scroll",
          "samples": [
            0,
            0,
            0,
            0,
            0
          ],
          "median": 0,
          "extras": [
            {
              "ms": 0,
              "inView": true,
              "box": {
                "x": 0,
                "y": 73,
                "width": 1280,
                "height": 33.5
              },
              "note": "比較用。到達クリックは S1 側で計測"
            },
            {
              "ms": 0,
              "inView": true,
              "box": {
                "x": 0,
                "y": 73,
                "width": 1280,
                "height": 33.5
              },
              "note": "比較用。到達クリックは S1 側で計測"
            },
            {
              "ms": 0,
              "inView": true,
              "box": {
                "x": 0,
                "y": 73,
                "width": 1280,
                "height": 33.5
              },
              "note": "比較用。到達クリックは S1 側で計測"
            },
            {
              "ms": 0,
              "inView": true,
              "box": {
                "x": 0,
                "y": 73,
                "width": 1280,
                "height": 33.5
              },
              "note": "比較用。到達クリックは S1 側で計測"
            },
            {
              "ms": 0,
              "inView": true,
              "box": {
                "x": 0,
                "y": 73,
                "width": 1280,
                "height": 33.5
              },
              "note": "比較用。到達クリックは S1 側で計測"
            }
          ]
        },
        "s2": {
          "name": "S2",
          "samples": [
            1211,
            968,
            1081,
            1394,
            966
          ],
          "median": 1081,
          "extras": [
            {
              "ms": 1211
            },
            {
              "ms": 968
            },
            {
              "ms": 1081
            },
            {
              "ms": 1394
            },
            {
              "ms": 966
            }
          ]
        },
        "s3YearEnd": {
          "name": "s3YearEnd",
          "samples": [
            929,
            1550,
            918,
            837,
            743
          ],
          "median": 918,
          "extras": [
            {
              "ms": 929
            },
            {
              "ms": 1550
            },
            {
              "ms": 918
            },
            {
              "ms": 837
            },
            {
              "ms": 743
            }
          ]
        },
        "s3Health": {
          "name": "s3Health",
          "samples": [
            1246,
            1178,
            1254,
            1162,
            1171
          ],
          "median": 1178,
          "extras": [
            {
              "ms": 1246
            },
            {
              "ms": 1178
            },
            {
              "ms": 1254
            },
            {
              "ms": 1162
            },
            {
              "ms": 1171
            }
          ]
        },
        "s3Hr": {
          "name": "s3Hr",
          "samples": [
            852,
            1015,
            625,
            782,
            857
          ],
          "median": 852,
          "extras": [
            {
              "ms": 852
            },
            {
              "ms": 1015
            },
            {
              "ms": 625
            },
            {
              "ms": 782
            },
            {
              "ms": 857
            }
          ]
        },
        "s4": {
          "name": "S4",
          "samples": [
            409,
            538,
            385,
            449,
            612
          ],
          "median": 449,
          "extras": [
            {
              "ms": 409
            },
            {
              "ms": 538
            },
            {
              "ms": 385
            },
            {
              "ms": 449
            },
            {
              "ms": 612
            }
          ]
        },
        "s5": {
          "name": "S5",
          "samples": [
            5081,
            3941,
            3653,
            3321,
            2553
          ],
          "median": 3653,
          "extras": [
            {
              "ms": 5081,
              "includesAnimationCompletion": false,
              "note": "S5 は機能完了まで。180ms 入室アニメの完了待ちは含めない。"
            },
            {
              "ms": 3941,
              "includesAnimationCompletion": false,
              "note": "S5 は機能完了まで。180ms 入室アニメの完了待ちは含めない。"
            },
            {
              "ms": 3653,
              "includesAnimationCompletion": false,
              "note": "S5 は機能完了まで。180ms 入室アニメの完了待ちは含めない。"
            },
            {
              "ms": 3321,
              "includesAnimationCompletion": false,
              "note": "S5 は機能完了まで。180ms 入室アニメの完了待ちは含めない。"
            },
            {
              "ms": 2553,
              "includesAnimationCompletion": false,
              "note": "S5 は機能完了まで。180ms 入室アニメの完了待ちは含めない。"
            }
          ]
        },
        "s6a": {
          "name": "S6-A",
          "samples": [
            246,
            366,
            466,
            388,
            437
          ],
          "median": 388,
          "extras": [
            {
              "ms": 246,
              "force": true
            },
            {
              "ms": 366,
              "force": true
            },
            {
              "ms": 466,
              "force": true
            },
            {
              "ms": 388,
              "force": true
            },
            {
              "ms": 437,
              "force": true
            }
          ]
        },
        "s6b": {
          "name": "S6-B",
          "samples": [
            1276,
            1303,
            1206,
            1316,
            1151
          ],
          "median": 1276,
          "extras": [
            {
              "ms": 1276,
              "closeMs": 968,
              "intentionalDelayMs": 900
            },
            {
              "ms": 1303,
              "closeMs": 704,
              "intentionalDelayMs": 900
            },
            {
              "ms": 1206,
              "closeMs": 1151,
              "intentionalDelayMs": 900
            },
            {
              "ms": 1316,
              "closeMs": 820,
              "intentionalDelayMs": 900
            },
            {
              "ms": 1151,
              "closeMs": 875,
              "intentionalDelayMs": 900
            }
          ]
        }
      },
      "extras": null
    }
  }
}
```

