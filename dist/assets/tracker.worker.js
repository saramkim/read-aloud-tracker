var __toBinary = Uint8Array.fromBase64 || /* @__PURE__ */ (() => {
  var table = new Uint8Array(128);
  for (var i = 0; i < 64; i++) table[i < 26 ? i + 65 : i < 52 ? i + 71 : i < 62 ? i - 4 : i * 4 - 205] = i;
  return (base64) => {
    var n = base64.length, bytes = new Uint8Array((n - (base64[n - 1] == "=") - (base64[n - 2] == "=")) * 3 / 4 | 0);
    for (var i2 = 0, j = 0; i2 < n; ) {
      var c0 = table[base64.charCodeAt(i2++)], c1 = table[base64.charCodeAt(i2++)];
      var c2 = table[base64.charCodeAt(i2++)], c3 = table[base64.charCodeAt(i2++)];
      bytes[j++] = c0 << 2 | c1 >> 4;
      bytes[j++] = c1 << 4 | c2 >> 2;
      bytes[j++] = c2 << 6 | c3;
    }
    return bytes;
  };
})();

// model/format.json
var format_default = {
  sha256: "4354ce17466dbf6930487d45f2c79482547f3ee8f02b435fca17bc2713e74eab",
  files: {
    acoustic: 726648,
    pointer: 174352,
    edge: 286722,
    scout: 154666,
    choice: 81260,
    advisor: 75990,
    decoder: 856708,
    phrasing: 106240,
    timing: 2010726,
    pauses: 45380,
    lexicon: 372770,
    spelling: 24650
  },
  alignment: {
    prior: [
      0.15,
      0.015183,
      0.030639,
      0.063633,
      0.016164,
      9164e-6,
      0.025764,
      0.012345,
      6716e-6,
      0.032583,
      0.017322,
      0.025422,
      0.029188,
      0.019902,
      0.019012,
      697e-5,
      0.020204,
      0.042998,
      0.038179,
      4836e-6,
      0.025371,
      0.033771,
      0.024662,
      0.049368,
      0.010114,
      0.016257,
      1933e-6,
      0.018031,
      0.03209,
      0.052554,
      9747e-6,
      0.051916,
      6112e-6,
      3358e-6,
      0.013184,
      0.014199,
      0.018529,
      5368e-6,
      0.026777,
      434e-6
    ],
    config: {
      temperature: 0.25,
      slow: {
        restart: 1e-22
      },
      fast: {
        restart: 1e-6
      },
      pointer: {
        neural: {
          seed: 1e-8,
          power: 0.72,
          scale: 1.4,
          history: 25
        }
      },
      edge: true,
      scout: {
        neural: {
          seed: 1e-7,
          power: 0.72,
          scale: 1.4
        }
      },
      aliases: {
        overlap: true,
        settle: 120
      },
      reserve: {
        ratio: 0.18
      }
    },
    regions: {
      period: 14,
      coarse: {},
      restore: {}
    },
    policy: {
      exit: 1.6,
      enter: 0.44,
      distant: 2.84,
      mixed: 1.8,
      long: 0.8,
      wait: 0.37,
      lead: 0.28,
      undo: 2.2,
      stop: {
        target: 0.845,
        trend: 0.93,
        instant: 0.965,
        history: 0.19,
        cost: 28e-4,
        floor: 0.02,
        drift: 0.05,
        solo: 0.065
      },
      dwell: {
        uphill: 0.32,
        arrival: 2.2,
        retrace: 0.2,
        echo: 3.8
      }
    },
    acoustic: {
      spec: {
        bits: 8,
        width: 32,
        n: 683904,
        compact: true
      },
      meta: {
        width: 192,
        taps: [
          [
            0,
            1,
            2
          ],
          [
            0,
            1,
            4
          ],
          [
            0,
            3
          ],
          [
            0,
            5
          ],
          [
            0,
            9
          ],
          [
            0,
            1
          ],
          [
            0,
            12
          ],
          [
            0,
            16
          ]
        ],
        heads: [
          79,
          40,
          40,
          40,
          9,
          79,
          40,
          40,
          9,
          8
        ]
      }
    },
    pointer: {
      spec: {
        bits: 8,
        width: 32,
        n: 164067,
        compact: true
      },
      meta: {
        step: 6e3,
        k: 32,
        factor: false,
        d: 96,
        tensors: {
          "text.weight": [
            0,
            [
              350,
              96
            ]
          ],
          "key.weight": [
            33600,
            [
              96,
              96
            ]
          ],
          "key.bias": [
            42816,
            [
              96
            ]
          ],
          "input.weight": [
            42912,
            [
              96,
              480
            ]
          ],
          "input.bias": [
            88992,
            [
              96
            ]
          ],
          "memory.weight_ih_l0": [
            89088,
            [
              288,
              96
            ]
          ],
          "memory.weight_hh_l0": [
            116736,
            [
              288,
              96
            ]
          ],
          "memory.bias_ih_l0": [
            144384,
            [
              288
            ]
          ],
          "memory.bias_hh_l0": [
            144672,
            [
              288
            ]
          ],
          "query.weight": [
            144960,
            [
              96,
              192
            ]
          ],
          "query.bias": [
            163392,
            [
              96
            ]
          ],
          "level.weight": [
            163488,
            [
              3,
              192
            ]
          ],
          "level.bias": [
            164064,
            [
              3
            ]
          ]
        }
      }
    },
    choice: {
      spec: {
        bits: 8,
        width: 32,
        n: 76476,
        compact: true
      },
      meta: {
        heads: 8,
        architecture: "choice",
        tensors: {
          "input.weight": [
            0,
            [
              80,
              246
            ]
          ],
          "input.bias": [
            19680,
            [
              80
            ]
          ],
          "memory.weight_ih_l0": [
            19760,
            [
              192,
              80
            ]
          ],
          "memory.weight_hh_l0": [
            35120,
            [
              192,
              64
            ]
          ],
          "memory.bias_ih_l0": [
            47408,
            [
              192
            ]
          ],
          "memory.bias_hh_l0": [
            47600,
            [
              192
            ]
          ],
          "readout.weight": [
            47792,
            [
              64,
              144
            ]
          ],
          "readout.bias": [
            57008,
            [
              64
            ]
          ],
          "context.weight": [
            57072,
            [
              224,
              64
            ]
          ],
          "context.bias": [
            71408,
            [
              224
            ]
          ],
          "measure.weight": [
            71632,
            [
              20,
              110
            ]
          ],
          "measure.bias": [
            73832,
            [
              20
            ]
          ],
          "fuse.weight": [
            73852,
            [
              24,
              100
            ]
          ],
          "fuse.bias": [
            76252,
            [
              24
            ]
          ],
          "score.weight": [
            76276,
            [
              8,
              24
            ]
          ],
          "score.bias": [
            76468,
            [
              8
            ]
          ]
        },
        lags: [
          2,
          6,
          14,
          29
        ],
        dim: 246,
        shifts: [
          0,
          40,
          90
        ],
        onsets: [
          20,
          105
        ],
        clocks: [
          -70,
          -160,
          140
        ],
        slotWidth: 110
      }
    },
    advisor: {
      spec: {
        bits: 8,
        width: 32,
        n: 71516,
        compact: true
      },
      meta: {
        heads: 8,
        architecture: "choice",
        tensors: {
          "input.weight": [
            0,
            [
              80,
              187
            ]
          ],
          "input.bias": [
            14960,
            [
              80
            ]
          ],
          "memory.weight_ih_l0": [
            15040,
            [
              192,
              80
            ]
          ],
          "memory.weight_hh_l0": [
            30400,
            [
              192,
              64
            ]
          ],
          "memory.bias_ih_l0": [
            42688,
            [
              192
            ]
          ],
          "memory.bias_hh_l0": [
            42880,
            [
              192
            ]
          ],
          "readout.weight": [
            43072,
            [
              64,
              144
            ]
          ],
          "readout.bias": [
            52288,
            [
              64
            ]
          ],
          "context.weight": [
            52352,
            [
              224,
              64
            ]
          ],
          "context.bias": [
            66688,
            [
              224
            ]
          ],
          "measure.weight": [
            66912,
            [
              20,
              98
            ]
          ],
          "measure.bias": [
            68872,
            [
              20
            ]
          ],
          "fuse.weight": [
            68892,
            [
              24,
              100
            ]
          ],
          "fuse.bias": [
            71292,
            [
              24
            ]
          ],
          "score.weight": [
            71316,
            [
              8,
              24
            ]
          ],
          "score.bias": [
            71508,
            [
              8
            ]
          ]
        },
        lags: [
          2,
          6,
          14,
          29
        ],
        dim: 187,
        shifts: [
          0,
          40,
          90
        ],
        onsets: [
          20,
          105
        ],
        clocks: [
          -70,
          -160,
          140
        ],
        slotWidth: 98
      }
    },
    fusion: {
      weight: 0.52,
      window: true
    },
    edge: {
      spec: {
        bits: 8,
        width: 32,
        n: 269850,
        compact: true
      },
      meta: {
        taps: [
          [
            0,
            2,
            5
          ],
          [
            0,
            4,
            10
          ],
          [
            0,
            9,
            16
          ]
        ],
        step: 42e3,
        tensors: {
          "input.weight": [
            0,
            [
              128,
              480
            ]
          ],
          "input.bias": [
            61440,
            [
              128
            ]
          ],
          "past.0.weight": [
            61568,
            [
              128,
              384
            ]
          ],
          "past.0.bias": [
            110720,
            [
              128
            ]
          ],
          "past.1.weight": [
            110848,
            [
              128,
              384
            ]
          ],
          "past.1.bias": [
            16e4,
            [
              128
            ]
          ],
          "past.2.weight": [
            160128,
            [
              128,
              384
            ]
          ],
          "past.2.bias": [
            209280,
            [
              128
            ]
          ],
          "audio.weight": [
            209408,
            [
              96,
              128
            ]
          ],
          "audio.bias": [
            221696,
            [
              96
            ]
          ],
          "phones.weight": [
            221792,
            [
              40,
              8
            ]
          ],
          "code.weight": [
            222112,
            [
              128,
              128
            ]
          ],
          "code.bias": [
            238496,
            [
              128
            ]
          ],
          "text.weight": [
            238624,
            [
              96,
              128
            ]
          ],
          "text.bias": [
            250912,
            [
              96
            ]
          ],
          "fuse.weight": [
            251008,
            [
              80,
              192
            ]
          ],
          "fuse.bias": [
            266368,
            [
              80
            ]
          ],
          "output.weight": [
            266448,
            [
              42,
              80
            ]
          ],
          "output.bias": [
            269808,
            [
              42
            ]
          ]
        },
        deadlines: [
          -105,
          -45,
          0,
          30,
          65,
          110,
          180
        ]
      }
    },
    scout: {
      spec: {
        bits: 8,
        width: 32,
        n: 145539,
        compact: true
      },
      meta: {
        step: 3e4,
        k: 32,
        factor: true,
        d: 96,
        tensors: {
          "text.weight": [
            0,
            [
              350,
              96
            ]
          ],
          "input.weight": [
            33600,
            [
              96,
              384
            ]
          ],
          "input.bias": [
            70464,
            [
              96
            ]
          ],
          "memory.weight_ih_l0": [
            70560,
            [
              288,
              96
            ]
          ],
          "memory.weight_hh_l0": [
            98208,
            [
              288,
              96
            ]
          ],
          "memory.bias_ih_l0": [
            125856,
            [
              288
            ]
          ],
          "memory.bias_hh_l0": [
            126144,
            [
              288
            ]
          ],
          "query.weight": [
            126432,
            [
              96,
              192
            ]
          ],
          "query.bias": [
            144864,
            [
              96
            ]
          ],
          "level.weight": [
            144960,
            [
              3,
              192
            ]
          ],
          "level.bias": [
            145536,
            [
              3
            ]
          ]
        }
      }
    }
  },
  decoder: {
    models: [
      {
        phrasing: true,
        tensors: {
          "frame.bias": [
            16640,
            [
              80
            ]
          ],
          "frame.weight": [
            0,
            [
              80,
              208
            ]
          ],
          "frame2.bias": [
            61488,
            [
              64
            ]
          ],
          "frame2.weight": [
            55344,
            [
              64,
              96
            ]
          ],
          "interact.bias": [
            69744,
            [
              64
            ]
          ],
          "interact.weight": [
            61552,
            [
              64,
              128
            ]
          ],
          "joint.bias": [
            55248,
            [
              96
            ]
          ],
          "joint.weight": [
            35280,
            [
              96,
              208
            ]
          ],
          "local.bias": [
            31056,
            [
              64
            ]
          ],
          "local.weight": [
            16720,
            [
              64,
              224
            ]
          ],
          "rest.bias": [
            71229,
            [
              9
            ]
          ],
          "rest.weight": [
            70653,
            [
              9,
              64
            ]
          ],
          "score.bias": [
            70640,
            [
              13
            ]
          ],
          "score.weight": [
            69808,
            [
              13,
              64
            ]
          ],
          "word.bias": [
            35216,
            [
              64
            ]
          ],
          "word.weight": [
            31120,
            [
              64,
              64
            ]
          ]
        },
        bytes: 284952
      },
      {
        tensors: {
          "frame.bias": [
            16640,
            [
              80
            ]
          ],
          "frame.weight": [
            0,
            [
              80,
              208
            ]
          ],
          "frame2.bias": [
            60464,
            [
              64
            ]
          ],
          "frame2.weight": [
            54320,
            [
              64,
              96
            ]
          ],
          "interact.bias": [
            68720,
            [
              64
            ]
          ],
          "interact.weight": [
            60528,
            [
              64,
              128
            ]
          ],
          "joint.bias": [
            54224,
            [
              96
            ]
          ],
          "joint.weight": [
            34256,
            [
              96,
              208
            ]
          ],
          "local.bias": [
            30032,
            [
              64
            ]
          ],
          "local.weight": [
            16720,
            [
              64,
              208
            ]
          ],
          "rest.bias": [
            70205,
            [
              9
            ]
          ],
          "rest.weight": [
            69629,
            [
              9,
              64
            ]
          ],
          "score.bias": [
            69616,
            [
              13
            ]
          ],
          "score.weight": [
            68784,
            [
              13,
              64
            ]
          ],
          "word.bias": [
            34192,
            [
              64
            ]
          ],
          "word.weight": [
            30096,
            [
              64,
              64
            ]
          ]
        },
        bytes: 280856
      },
      {
        cuts: [
          -160,
          -85,
          -40,
          -15,
          0,
          20,
          40,
          60,
          80,
          120,
          200,
          360,
          650
        ],
        marks: 8,
        phrasing: true,
        tensors: {
          "frame.bias": [
            16640,
            [
              80
            ]
          ],
          "frame.weight": [
            0,
            [
              80,
              208
            ]
          ],
          "frame2.bias": [
            62e3,
            [
              64
            ]
          ],
          "frame2.weight": [
            55856,
            [
              64,
              96
            ]
          ],
          "interact.bias": [
            70256,
            [
              64
            ]
          ],
          "interact.weight": [
            62064,
            [
              64,
              128
            ]
          ],
          "joint.bias": [
            55760,
            [
              96
            ]
          ],
          "joint.weight": [
            35792,
            [
              96,
              208
            ]
          ],
          "local.bias": [
            31568,
            [
              64
            ]
          ],
          "local.weight": [
            16720,
            [
              64,
              232
            ]
          ],
          "rest.bias": [
            72716,
            [
              9
            ]
          ],
          "rest.weight": [
            72140,
            [
              9,
              64
            ]
          ],
          "score.bias": [
            72112,
            [
              28
            ]
          ],
          "score.weight": [
            70320,
            [
              28,
              64
            ]
          ],
          "word.bias": [
            35728,
            [
              64
            ]
          ],
          "word.weight": [
            31632,
            [
              64,
              64
            ]
          ]
        },
        bytes: 290900
      }
    ],
    policy: {
      travel: 5,
      ballast: 6,
      advance: 12,
      confirm: 0.24,
      twins: 3,
      local: 6,
      moving: 2,
      bridge: 0.24,
      near: 0.38,
      grace: 14,
      lead: 2.65,
      free: 62,
      forget: 40,
      window: 8,
      price: 1,
      express: 0.5,
      guard: {
        long: 16,
        minimum: 6,
        close: 3,
        against: 26,
        skip: 0.22,
        span: 6,
        stale: 125,
        quick: 0.1
      },
      deadline: 0.45,
      short: 0.36,
      long: 2,
      rapid: {
        run: 2,
        both: 0,
        pre: 0.32,
        bare: 6,
        allow: 0.22,
        edge: 18,
        repeat: 10,
        healthy: 0.44,
        decay: 0.995
      },
      speed: {
        level: 0.72,
        scale: 3,
        rate: 5e-3,
        start: 0.68,
        ahead: 54,
        remote: 0,
        back: 0,
        short: 110,
        burst: 8,
        minimum: 0.36,
        slack: 0.4,
        boost: 37,
        dilute: 0.69,
        light: 0.045,
        response: {
          catchUp: 0.37,
          release: 0.16
        }
      },
      cross: {
        edge: 64,
        reach: 2,
        span: 125,
        cost: 7,
        normal: 12,
        match: 1,
        proof: 20,
        universal: 0,
        similar: 12,
        continuity: 17,
        resolve: 10
      },
      returning: 0.6,
      relevance: {
        opening: 45,
        off: 0.03,
        out: 0.13
      }
    },
    script: {
      vocab: 1617,
      tensors: {
        "head.bias": [
          26556,
          [
            4
          ]
        ],
        "head.weight": [
          26364,
          [
            4,
            48
          ]
        ],
        "layer.bias": [
          26316,
          [
            48
          ]
        ],
        "layer.weight": [
          19404,
          [
            48,
            144
          ]
        ],
        "lookup.weight": [
          0,
          [
            1617,
            12
          ]
        ]
      }
    }
  },
  timing: {
    options: {
      risk: 1.95,
      distance: 2.5,
      expiry: 0.64,
      brief: 0.34,
      rescue: 0.27,
      away: 2,
      credit: 0.185,
      preview: 0.83,
      confidence: 0.91,
      stagger: {
        blend: 0.26,
        brief: 0.8
      },
      onset: {
        paired: 0.25,
        solo: 0.57
      },
      interruption: {
        start: 0.7,
        keep: 0.56,
        confirm: 8
      }
    },
    models: {
      sequence: {
        spec: {
          bits: 8,
          width: 32,
          n: 369828,
          compact: true
        },
        meta: {
          inputs: 295,
          depth: 2,
          hidden: 128,
          outputs: 164,
          layout: "timeline"
        },
        bytes: 392972
      },
      breath: {
        spec: {
          bits: 8,
          width: 32,
          n: 105205,
          compact: true
        },
        meta: {
          inputs: 144,
          depth: 2,
          hidden: 72,
          outputs: 13
        },
        bytes: 111792
      },
      first: {
        spec: {
          bits: 8,
          width: 32,
          n: 16361,
          compact: true
        },
        meta: {
          inputs: 61,
          depth: 1,
          hidden: 40,
          outputs: 1
        },
        bytes: 17408
      },
      filter: {
        spec: {
          bits: 8,
          width: 32,
          n: 14810,
          compact: true
        },
        meta: {
          inputs: 32,
          hidden: 24,
          lags: [
            1,
            2,
            4,
            8,
            14,
            22
          ],
          jumps: [
            1,
            1,
            1,
            2,
            3,
            4
          ],
          outputs: 2
        },
        bytes: 15742
      },
      clock: {
        spec: {
          bits: 8,
          width: 32,
          n: 586310,
          compact: true
        },
        meta: {
          inputs: 336,
          depth: 2,
          hidden: 160,
          outputs: 390
        },
        bytes: 622982
      },
      words: {
        spec: {
          bits: 8,
          width: 32,
          n: 91424,
          compact: true
        },
        bytes: 97138
      },
      acoustic: {
        spec: {
          bits: 8,
          width: 32,
          n: 683904,
          compact: true
        },
        bytes: 726648
      },
      stop: {
        spec: {
          bits: 8,
          width: 32,
          n: 24490,
          compact: true
        },
        meta: {
          inputs: 76,
          depth: 1,
          hidden: 48,
          outputs: 10
        },
        bytes: 26044
      }
    }
  }
};

// native/dense.wasm
var dense_default = __toBinary("AGFzbQEAAAABDQJgAAF/YAV/f39/fwADBAMAAAEFAwEAEAYJAX8BQYCAwAALByAEBm1lbW9yeQIABGhlYXAAAAR0aWxlAAEFYXBwbHkAAgqrCAMIAEGAgMCAAAsEAEEgC5oIBAN/CHsCfwF7AkACQCAAQSBODQAgACEFDAELIAFBAUghBiABQQN0QQhqQQR0IQcDQCAD/QAEcCEIIAP9AARgIQkgA/0ABFAhCiAD/QAEQCELIAP9AAQwIQwgA/0ABCAhDSAD/QAEECEOIAP9AAQAIQ8CQCAGDQAgAiEFIAEhECADIREDQCAIIBH9AATwASAF/QkCACIS/eYB/eQBIQggCSAR/QAE4AEgEv3mAf3kASEJIAogEf0ABNABIBL95gH95AEhCiALIBH9AATAASAS/eYB/eQBIQsgDCAR/QAEsAEgEv3mAf3kASEMIA0gEf0ABKABIBL95gH95AEhDSAOIBH9AASQASAS/eYB/eQBIQ4gDyAR/QAEgAEgEv3mAf3kASEPIAVBBGohBSARQYABaiERIBBBf2oiEA0ACwsgBCAI/QsEcCAEIAn9CwRgIAQgCv0LBFAgBCAL/QsEQCAEIAz9CwQwIAQgDf0LBCAgBCAO/QsEECAEIA/9CwQAIARBgAFqIQQgAyAHaiEDIABBP0ohESAAQWBqIgUhACARDQALCwJAAkACQAJAAkAgBUF4ag4RAgQEBAQEBAQBBAQEBAQEBAAECyAD/QAEUCESIAP9AARAIQkgA/0ABDAhCiAD/QAEICELIAP9AAQQIQwgA/0ABAAhDQJAIAFBAUgNACADQbABaiERA0AgEiAR/QAEACAC/QkCACII/eYB/eQBIRIgCSARQXBq/QAEACAI/eYB/eQBIQkgCiARQWBq/QAEACAI/eYB/eQBIQogCyARQVBq/QAEACAI/eYB/eQBIQsgDCARQUBq/QAEACAI/eYB/eQBIQwgDSARQbB/av0ABAAgCP3mAf3kASENIAJBBGohAiARQeAAaiERIAFBf2oiAQ0ACwsgBCAJ/QsEQCAEIAr9CwQwIAQgC/0LBCAgBCAM/QsEECAEIA39CwQAQdAAIREMAgsgA/0ABDAhEiAD/QAEICEJIAP9AAQQIQogA/0ABAAhCwJAIAFBAUgNACADQfAAaiERA0AgEiAR/QAEACAC/QkCACII/eYB/eQBIRIgCSARQXBq/QAEACAI/eYB/eQBIQkgCiARQWBq/QAEACAI/eYB/eQBIQogCyARQVBq/QAEACAI/eYB/eQBIQsgAkEEaiECIBFBwABqIREgAUF/aiIBDQALCyAEIAn9CwQgIAQgCv0LBBAgBCAL/QsEAEEwIREMAQsgA/0ABBAhEiAD/QAEACEIAkAgAUEBSA0AIANBMGohEQNAIBIgEf0ABAAgAv0JAgAiCf3mAf3kASESIAggEUFwav0ABAAgCf3mAf3kASEIIAJBBGohAiARQSBqIREgAUF/aiIBDQALCyAEIAj9CwQAQRAhEQsgBCARaiAS/QsEAAsL");

// native/global.wasm
var global_default = __toBinary("AGFzbQEAAAABFgJgAAF/YA1/f39/f39/f39/fHx/AX8DBQQAAAABBQMBABIGCQF/AUGAgMAACwcsBQZtZW1vcnkCAARoZWFwAAAGc2NvcmVzAAEFdGFibGUAAgdhZHZhbmNlAAMK0wsECABB8KvGgAALCABBgIDAgAALCABB4KvAgAALtQsLAX8HfAF/A3wEfwF8Bn8BfAJ7BHwBfUEAIQ0CQAJAIAANAEQAAAAAAAAAACEORAAAAAAAAPB/IQ9EAAAAAAAAAAAhEEQAAAAAAAAAACERRAAAAAAAAAAAIRJEAAAAAAAAAAAhE0QAAAAAAAAAACEUQQAhFUQAAAAAAAAAACEWDAELQQAhFUQAAAAAAAAAACEORAAAAAAAAAAAIRBEAAAAAAAAAAAhF0QAAAAAAAAAACERRAAAAAAAAAAAIRJEAAAAAAAAAAAhE0QAAAAAAAAAACEURAAAAAAAAAAAIRhEAAAAAAAAAAAhFkQAAAAAAAAAACEPQQAhGQNAAkACQCABIBlBAnRqKAIAIhogASAZQQFqIhtBAnRqKAIAIhxJDQBEAAAAAAAAAAAhHQwBCyAEIBpBA3QiHmohHyAFIB5qISAgAiAaai0AACEhRAAAAAAAAAAAIR0gAiEiIAMhIyAPISQDQCAWIQ8gGCEWICD9DAD8P0YA/D9GAPw/RgD8P0b9DAAAAAAAAAAAAAAAAAAAAAAgIUH/AXFBBHRBgIDAgABq/QAEACAiIBpqIh5BAWotAAAiIUEEdEGghsCAAGr9AAQA/eQBIB5BAmotAABBBHRBwIzAgABq/QAEACAeQQNqLQAAQQR0QeCSwIAAav0ABAD95AH95AEgHkEEai0AAEEEdEGAmcCAAGr9AAQAIB5BBWotAABBBHRBoJ/AgABq/QAEAP3kAf3kASAjIBpqLQAAQQR0QcClwIAAav0ABAD95AH9DAAAAEMAAABDAAAAQwAAAEP95gH9DAAAwEUAAMBFAADARQAAwEX95AH96wH96gEiJSAl/fgBIiX9+gH95QEgJf0bAUECdEHgq8CAAGogJf0bAEECdEHgq8CAAGr9CgIA/VcCAAEiJiAl/RsCQQJ0QeSrw4AAav0KAgAiJf0NBAUGBwwNDg8UFRYXHB0eHyAmICX9DQABAgMICQoLEBESExgZGhsiJf3lAf3mASAl/eQBIiX9HwK7IicgCqIgHysDACIYICX9HwC7IiiiICRE+n5qvHSTaD+iIBYgD0R7FK5H4XqkP6KgoCAl/R8Bu0R7FK5H4XrUP6IiKaKgIiSgIio5AwAgECApICigoCEQIBQgJKAhFCAdICqgIR0gEiAkICeioCESIBEgJ6AhESATICcgJ6KgIRMgIkEBaiEiICNBAWohIyAfQQhqIR8gIEEIaiEgIA8hJCAaIBxBf2oiHEcNAAsLIAYgGUEDdGogHTkDACAdIBcgHSAXZCIeGyEXIBkgFSAeGyEVIA4gHaAhDiAbIRkgGyAARw0ACyABQQRqIR5EAAAAAAAA8D8gDqMhDyABKAIAIRpEAAAAAAAAAAAhFiAAIR8DQCAGIA8gBisDAKI5AwAgByAPIAUgGkEDdGorAwCiIAuiOQMAIA8gBSAeKAIAIhpBf2pBA3QiIGorAwCiISdDAAAAACErAkAgDA0AIAQgIGorAwC2ISsLIAggJ0QAAAAAAADwPyAnICcgK7ugRC1DHOviNho/oKOhokThehSuR+HaP6IiJzkDACAGQQhqIQYgB0EIaiEHIB5BBGohHiAIQQhqIQggFiAnoCEWIB9Bf2oiHw0ACwsCQAJAAkAgASAAQQJ0aigCACIfDgICAQALIA/9FCElIB9BfnEiDSEaIAUhHgNAIB4gJSAe/QADAP3yAf0LAwAgHkEQaiEeIBpBfmoiGg0ACyAfIA1GDQELIB8gDWshGiAFIA1BA3RqIR4DQCAeIA8gHisDAKI5AwAgHkEIaiEeIBpBf2oiGg0ACwsgCSAWOQMQIAkgEDkDCCAJIA45AwAgCSARIAqiIA+iOQMgIAkgFCAfuCInoiAQozkDMCAJIBMgJ6IgESARokSgwuv+S0i0OaCjOQMoIAkgEiAnoiAUIBGiRKDC6/5LSLQ5oKM5AxggFQs=");

// native/tiled.wasm
var tiled_default = __toBinary("AGFzbQEAAAABCAJgAAF/YAAAAwkIAAAAAAABAAEFAwEAPAYJAX8BQYCAwAALB1UJBm1lbW9yeQIACnBhcmFtZXRlcnMAAAVpbnB1dAABBm91dHB1dAACBWJ5dGVzAAMIY2hhbm5lbHMABAVyZXNldAAFBWJsb2NrAAYHcHJlZGljdAAHCuUKCAgAQaCAwIAACwgAQaD85oEACwgAQaD/5oEACwcAQYD8pgELBQBBgAMLHABBoIvngQBBAEGAlgf8CwBBAEEANgKgoe6BAAsEAEEgC5cKBRV/CHsBfwF7A31BACEAQQAoAqCh7oEAIgFBgAZsIgJBoIvngQBqIgNBoPzmgQBBgAP8CgAAIAFBEWohBEGggMCAACEFQaCL54EAIQYDQCAAIgdBAWoiAEGA5gBsIAJqQaCL54EAaiIIIAVBwAFB4AAgBxsiCUGABmwiCkEDQQIgB0ECSRsiC2xqQYAG/AoAACAJQQd0IQwgBSAKakGABmohDSAFIQ5BACEPA0AgDSEQIAYgBCAHQQNsIA9qQYCAwIAAai0AAGtBEW9BgAZsaiERQQAhEiAOIRMDQCAIIBJBBHRqIhT9AARwIRUgFP0ABGAhFiAU/QAEUCEXIBT9AARAIRggFP0ABDAhGSAU/QAEICEaIBT9AAQQIRsgFP0ABAAhHCATIQ0gESEFIAkhHQNAIBwgDf0ABAAgBf0JAgAiHv3mAf3kASEcIBUgHiANQfAAav0ABAD95gH95AEhFSAWIB4gDUHgAGr9AAQA/eYB/eQBIRYgFyAeIA1B0ABq/QAEAP3mAf3kASEXIBggHiANQcAAav0ABAD95gH95AEhGCAZIB4gDUEwav0ABAD95gH95AEhGSAaIB4gDUEgav0ABAD95gH95AEhGiAbIB4gDUEQav0ABAD95gH95AEhGyANQYABaiENIAVBBGohBSAdQX9qIh0NAAsgFCAV/QsEcCAUIBb9CwRgIBQgF/0LBFAgFCAY/QsEQCAUIBn9CwQwIBQgGv0LBCAgFCAb/QsEECAUIBz9CwQAIBMgDGohEyASQShJIQ0gEkEIaiESIA0NAAsgECAKaiENIA4gCmohDiAPQQFqIg8gC0cNAAtBgHohBQNAIAMgBWoiDUGA7ABqIh0qAgAhH0MAAAAAISBDAAAAACEhAkAgB0UNACANQYAGaioCAENmZiY/lCEhCyAdIB8gIZIiIUPNzMw9lCAhICFDAAAAAF0bOAIAIA1BhOwAaiIdKgIAISECQCAHRQ0AIA1BhAZqKgIAQ2ZmJj+UISALIB0gISAgkiIhQ83MzD2UICEgIUMAAAAAXRs4AgAgBUEIaiIFDQALIAZBgOYAaiEGIANBgOYAaiEDIA5BgAZqIQUgAEEIRw0AC0Gg/+aBACAOQYCGEmpBgAz8CgAAQQAhFANAIBRBBHQiDUGQgOeBAGr9AAQAIRUgDUGAgOeBAGr9AAQAIRYgDUHw/+aBAGr9AAQAIRcgDUHg/+aBAGr9AAQAIRggDUHQ/+aBAGr9AAQAIRkgDUHA/+aBAGr9AAQAIRogDUGw/+aBAGr9AAQAIRsgDUGg/+aBAGoiHf0ABAAhHCAQIQ1BACEFA0AgFSADIAVq/QkCACIeIA1B8ABq/QAEAP3mAf3kASEVIBYgHiANQeAAav0ABAD95gH95AEhFiAXIB4gDUHQAGr9AAQA/eYB/eQBIRcgGCAeIA1BwABq/QAEAP3mAf3kASEYIBkgHiANQTBq/QAEAP3mAf3kASEZIBogHiANQSBq/QAEAP3mAf3kASEaIBsgHiANQRBq/QAEAP3mAf3kASEbIBwgDf0ABAAgHv3mAf3kASEcIA1BgAFqIQ0gBUEEaiIFQYAGRw0ACyAdIBX9CwRwIB0gFv0LBGAgHSAX/QsEUCAdIBj9CwRAIB0gGf0LBDAgHSAa/QsEICAdIBv9CwQQIB0gHP0LBAAgEEGAwAFqIRAgFEHYAEkhDSAUQQhqIRQgDQ0AC0EAIAFBAWpBEW82AqCh7oEACwshAQBBgIDAAAsYAAECAAEEAAMAAAUAAAkAAAEAAAwAABAA");

// src/model/decode.js
function layout(bits, width2) {
  if (![4, 5, 6, 7, 8].includes(bits) || !Number.isInteger(width2) || width2 * bits % 8 || width2 < 2 || width2 > 256)
    throw Error("Invalid codec");
}
function decode(bytes, { bits, width: width2, n, compact = false }) {
  if (!Number.isSafeInteger(n) || n <= 0 || n > 4e6) throw Error("Invalid parameter count");
  if (bits === 32) {
    if (bytes.byteLength !== 4 * n) throw Error("Invalid model bytes");
    return Uint8Array.from(bytes);
  }
  layout(bits, width2);
  if (typeof compact !== "boolean") throw Error("Invalid scale type");
  const header = compact ? 2 : 4, zero = 1 << bits - 1, mask = 2 * zero - 1;
  const stride = header + width2 * bits / 8;
  if (bytes.length !== Math.ceil(n / width2) * stride) throw Error("Incomplete weights");
  const raw = new Float32Array(n);
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const temp = new DataView(new ArrayBuffer(4));
  for (let i = 0, p = 0; i < n; i += width2, p += stride) {
    if (compact) temp.setUint32(0, data.getUint16(p, true) << 16);
    const scale = compact ? temp.getFloat32(0) : data.getFloat32(p, true);
    if (!Number.isFinite(scale) || scale < 0) throw Error("Invalid scale");
    const size = Math.min(width2, n - i);
    for (let j = 0; j < size; j++) {
      const index = p + header + (j * bits >> 3), shift = j * bits & 7;
      const pair = shift + bits > 8 ? bytes[index] + 256 * bytes[index + 1] : bytes[index];
      const q = (pair >>> shift & mask) - zero;
      raw[i + j] = q * scale;
    }
  }
  return new Uint8Array(raw.buffer);
}

// src/model/linear.js
function kernel(module, f, tensors, packed) {
  const instance = new WebAssembly.Instance(module).exports;
  const { memory } = instance;
  const tile2 = instance.tile();
  const units = 8;
  const ceil = (n) => Math.ceil(n / units) * units;
  let position = instance.heap();
  let floats2 = 512;
  for (const [name, [, shape]] of Object.entries(tensors)) {
    if (shape.length !== 2) continue;
    const [rows, cols] = shape;
    const heads = name === "text.weight" && rows === 350 ? 3 : 1;
    floats2 += ceil(rows) * (cols + 2 * heads);
  }
  const need = position + 4 * floats2;
  const grow = Math.ceil((need - memory.buffer.byteLength) / 65536);
  if (grow > 0) memory.grow(grow);
  function take(n) {
    const out = new Float32Array(memory.buffer, position, n);
    position += 4 * ceil(n);
    return out;
  }
  const x = take(512);
  function pack(key, rows, cols, weight, bias) {
    if (cols > x.length) throw Error("Unexpected projection width");
    const size = ceil(rows);
    const data = take(size * (cols + 1));
    const dest = take(size);
    const y = dest.subarray(0, rows);
    const prior = packed?.get(key);
    if (prior) data.set(prior);
    else {
      let p = 0;
      for (let j = 0; j < rows; j += tile2) {
        const width2 = Math.min(tile2, size - j);
        for (let r = 0; r < width2; r++) data[p++] = j + r < rows && bias ? bias(j + r) : 0;
        for (let i = 0; i < cols; i++) {
          for (let r = 0; r < width2; r++) data[p++] = j + r < rows ? weight(j + r, i) : 0;
        }
      }
      packed?.set(key, data.slice());
    }
    return (values, start = 0) => {
      if (values.length === cols && !start) x.set(values);
      else for (let i = 0; i < cols; i++) x[i] = values[start + i];
      instance.apply(size, cols, x.byteOffset, data.byteOffset, dest.byteOffset);
      return y;
    };
  }
  function matrix(name, bias = name + ".bias", key = name + ".weight") {
    const [offset, [rows, cols]] = tensors[key];
    const b = tensors[bias][0];
    return pack(
      key,
      rows,
      cols,
      (i, j) => f[offset + i * cols + j],
      (i) => f[b + i]
    );
  }
  function project(k) {
    const off = tensors["text.weight"][0];
    const networks = [0, 1, 2].map((h) => pack(h, 350, k, (i, j) => f[off + (3 * i + h) * k + j]));
    return (q, level, scale, target) => {
      for (let i = 0; i < 3; i++) {
        const y = networks[i](q, i * k);
        for (let j = 0; j < 350; j++) target[4 * j + i] = y[j] * scale + (j < 50 ? level[i] : 0);
      }
    };
  }
  return { matrix, project, emb: tensors["text.weight"] ? f.subarray(tensors["text.weight"][0]) : null };
}

// src/model/recurrent.js
var sigmoid = (x) => 1 / (1 + Math.exp(-x));
function align(inputs) {
  const ring = [], out = new Float32Array(inputs);
  return (x) => {
    if (x.length !== inputs - 63) throw RangeError("Unexpected timeline features");
    out.set(x);
    const delta = Math.round(x[12] * 5);
    if (Math.abs(delta) >= 5) ring.length = 0;
    for (const frame of ring) frame.shift += delta;
    let i = x.length;
    for (const lag of [1, 3, 6]) {
      const frame = ring[lag - 1];
      for (const h of [0, 2, 5]) {
        for (let k = 0; k < 7; k++) {
          const index = frame ? k - frame.shift : -1;
          out[i++] = index >= 0 && index < 7 ? frame.row[h * 9 + index] : -1;
        }
      }
    }
    ring.unshift({ shift: 0, row: out.slice(91, 145) });
    if (ring.length > 6) ring.pop();
    return out;
  };
}
function normalize(v, i) {
  let peak = -Infinity, total = 0;
  for (let j = i; j < i + 10; j++) peak = Math.max(peak, v[j]);
  for (let j = i; j < i + 10; j++) total += v[j] = Math.exp(v[j] - peak);
  for (let j = i; j < i + 10; j++) v[j] /= total;
}
function recurrent(spec, weights, module) {
  const { inputs, hidden: n, depth, outputs: outputs2 = 44 } = spec;
  const layout3 = {};
  let pos = 0;
  function add(name, rows, cols) {
    layout3[name + ".weight"] = [pos, [rows, cols]];
    pos += rows * cols;
    layout3[name + ".bias"] = [pos, [rows]];
    pos += rows;
  }
  for (let i = 0; i < depth; i++) add("cell" + i, n * 4, (i === 0 ? inputs : n) + n);
  add("read", outputs2, n);
  if (pos !== weights.length) throw Error("Incompatible recurrent model");
  const { matrix } = kernel(module, weights, layout3);
  const cells = Array.from({ length: depth }, (_, i) => matrix("cell" + i));
  const out = matrix("read");
  return () => {
    function layer(index) {
      const cols = index === 0 ? inputs : n;
      const x = new Float32Array(cols + n), c = new Float32Array(n), h = x.subarray(cols);
      const project = cells[index];
      return (frame) => {
        x.set(frame);
        const v = project(x);
        for (let i = 0; i < n; i++) {
          c[i] = sigmoid(v[i + n]) * c[i] + sigmoid(v[i]) * Math.tanh(v[i + 2 * n]);
          h[i] = sigmoid(v[i + 3 * n]) * Math.tanh(c[i]);
        }
        return h;
      };
    }
    const layers = Array.from({ length: depth }, (_, i) => layer(i));
    const z = new Float32Array(outputs2);
    const timeline = spec.layout === "timeline";
    const history2 = timeline || spec.layout === "decision" ? align(inputs) : null;
    return (frame, raw = false) => {
      if (history2 && frame.length !== inputs) frame = history2(frame);
      if (frame.length !== inputs) throw RangeError("Unexpected observation");
      for (const apply of layers) frame = apply(frame);
      z.set(out(frame));
      if (raw) return z;
      for (let j = 0; j < (timeline ? 44 : z.length); j++) z[j] = sigmoid(z[j]);
      if (timeline) for (let j = 44; j < z.length; j += 10) normalize(z, j);
      return z;
    };
  };
}

// src/model/convolution.js
var silu = (x) => x / (1 + Math.exp(-x));
function convolution({ inputs, hidden, lags: lags2, jumps, outputs: outputs2 }, weights, module) {
  const layout3 = {};
  let offset = 0;
  function add(key, rows, columns) {
    layout3[key + ".weight"] = [offset, [rows, columns]];
    offset += rows * columns;
    layout3[key + ".bias"] = [offset, [rows]];
    offset += rows;
  }
  add("start", hidden, inputs);
  for (let i = 0; i < lags2.length; i++) add("layer" + i, hidden, 4 * hidden);
  add("read", outputs2, hidden);
  if (offset !== weights.length) throw Error("Unexpected surface model length");
  const { matrix } = kernel(module, weights, layout3);
  const start = matrix("start"), score = matrix("read");
  const layers = lags2.map((_, i) => matrix("layer" + i));
  return (width2) => {
    const history2 = lags2.map((n) => Array.from({ length: n }, () => new Float32Array(hidden * width2)));
    const x = new Float32Array(inputs), z = new Float32Array(hidden * width2);
    const values = new Float32Array(4 * hidden), out = new Float32Array(outputs2 * width2);
    let tick = 0;
    return (packet, test = false) => {
      if (packet.length !== inputs * width2) throw Error("Invalid viewport shape");
      for (let i = 0; i < width2; i++) {
        for (let j = 0; j < inputs; j++)
          x[j] = test ? packet[i * inputs + j] : packet[i * inputs + j] / 120;
        const v = start(x);
        for (let j = 0; j < hidden; j++) z[i * hidden + j] = silu(v[j]);
      }
      for (let h = 0; h < layers.length; h++) {
        const previous = history2[h][tick % lags2[h]];
        const apply = layers[h];
        const backup = z.slice();
        for (let i = 0; i < width2; i++) {
          const a = i * hidden, b = a - jumps[h] * hidden;
          for (let j = 0; j < hidden; j++) {
            values[j] = z[a + j];
            values[hidden + j] = previous[a + j];
            values[2 * hidden + j] = b < 0 ? 0 : previous[b + j];
            values[3 * hidden + j] = previous[a + hidden + j] ?? 0;
          }
          const v = apply(values);
          for (let j = 0; j < hidden; j++) z[a + j] += 0.62 * silu(v[j]);
        }
        previous.set(backup);
      }
      tick++;
      for (let i = 0; i < width2; i++) out.set(score(z, i * hidden), i * outputs2);
      return out;
    };
  };
}
function decide(grid, filter, a, b, temperature = 1) {
  const n = b - a + 1;
  const p = new Float64Array(n), v = new Float64Array(n);
  return (pcm) => {
    const scores = filter(grid(pcm));
    let last = n / 56, absent = last;
    for (let i = 0; i < n; i++) {
      last += p[i] = Math.exp(Math.min(60, scores[2 * i] / temperature));
      absent += v[i] = Math.exp(Math.min(60, scores[2 * i + 1] / temperature));
    }
    let best = -1, index = 0;
    for (let i = 0; i < n; i++) {
      const score = v[i] / absent + 0.36 * p[i] / last;
      if (best < score) {
        best = score;
        index = i;
      }
    }
    return {
      target: index + a,
      trust: ((p[index - 1] ?? 0) + p[index] + (p[index + 1] ?? 0)) / last,
      aligned: 1 - n / 56 / last,
      voice: 1 - n / 56 / absent,
      peak: v[index] / absent
    };
  };
}

// src/text/tokenize.js
function tokenize(text) {
  if (typeof text !== "string") throw new TypeError("Expected a string of English text");
  const words = [];
  const runs = /[\p{Letter}\p{Number}\p{Mark}]+/gu;
  let start, end;
  function emit() {
    if (start !== void 0) words.push(Object.freeze({ start, end, text: text.slice(start, end) }));
  }
  for (const match of text.matchAll(runs)) {
    if (end !== match.index - 1 || !/['’]/.test(text[end])) {
      const initial = match[0].search(/[\p{Letter}\p{Number}]/u);
      if (initial < 0) continue;
      emit();
      start = match.index + initial;
    }
    end = match.index + match[0].length;
  }
  emit();
  return Object.freeze(words);
}
function trackingWords(text) {
  const words = tokenize(text);
  if (!words.length) throw new RangeError("The text contains no words");
  if (words.some((word) => word.end - word.start > 512))
    throw new RangeError("Split words longer than 512 UTF-16 code units before tracking");
  return words;
}
function spellingKey(word) {
  return word.text.normalize("NFKC").toLowerCase().replaceAll("'", "").replaceAll("’", "");
}
function checkIndex(index, length) {
  if (!Number.isInteger(index) || index < 0 || index >= length)
    throw new RangeError("Expected a zero-based word index within the text");
}
function checkViewport(first, last, length) {
  if (first === null && last === void 0) return null;
  checkIndex(first, length);
  checkIndex(last, length);
  if (first > last) throw new RangeError("Expected the first word before or equal to the last");
  return [first, last];
}

// src/audio/acoustic.js
var N = 512;
var bands = 48;
var taper = Float64Array.from(
  { length: 400 },
  (_, i) => (0.5 - 0.5 * Math.cos(2 * Math.PI * i / 399)) ** 0.85
);
var permutation = Uint16Array.from({ length: N }, (_, i) => {
  let n = 0;
  for (let j = 0; j < 9; j++) {
    n = 2 * n + (i & 1);
    i >>= 1;
  }
  return n;
});
var cosine = Float64Array.from({ length: N / 2 }, (_, i) => Math.cos(2 * Math.PI * i / N));
var sine = Float64Array.from({ length: N / 2 }, (_, i) => -Math.sin(2 * Math.PI * i / N));
function createBank() {
  const a = Math.log1p(45 / 700), b = Math.log1p(7800 / 700);
  const bounds = Array.from(
    { length: bands + 2 },
    (_, i) => 700 * Math.expm1(a + (b - a) * i / (bands + 1))
  );
  return Array.from({ length: bands }, (_, i) => {
    const [lo, mid, hi] = bounds.slice(i, i + 3);
    const first = Math.ceil(lo * N / 16e3);
    const weights = Float64Array.from({ length: Math.ceil(hi * N / 16e3) - first }, (_2, j) => {
      const hz = (j + first) * 16e3 / N;
      return Math.max(0, Math.min((hz - lo) / (mid - lo), (hi - hz) / (hi - mid)));
    });
    const norm2 = weights.reduce((s, v) => s + v, 0);
    return { first, weights: weights.map((v) => v / norm2) };
  });
}
var filters = createBank();
var Spectrum = class {
  re = new Float64Array(N);
  im = new Float64Array(N);
  frame = new Float64Array(400);
  data = new Uint8Array(bands);
  prior = 0;
  // Exactly 160 samples. No reference to the caller's remaining buffer.
  step(samples) {
    const { frame, re, im, data } = this;
    frame.copyWithin(0, 160);
    let power = 0;
    for (let i = 0; i < 160; i++) {
      const v = samples[i] / 32768;
      power += v * v;
      frame[240 + i] = v - 0.97 * this.prior;
      this.prior = v;
    }
    this.rms = Math.sqrt(power / 160);
    im.fill(0);
    re.fill(0);
    for (let i = 0; i < 400; i++) re[permutation[i]] = frame[i] * taper[i];
    for (let size = 2; size <= N; size *= 2) {
      const half = size / 2, step = N / size;
      for (let base = 0; base < N; base += size) {
        for (let i = base, k = 0; i < base + half; i++, k += step) {
          const j = i + half;
          const real = cosine[k] * re[j] - sine[k] * im[j];
          const imaginary = cosine[k] * im[j] + sine[k] * re[j];
          re[j] = re[i] - real;
          im[j] = im[i] - imaginary;
          re[i] += real;
          im[i] += imaginary;
        }
      }
    }
    for (let i = 0; i <= N / 2; i++) re[i] = re[i] * re[i] + im[i] * im[i];
    for (let i = 0; i < bands; i++) {
      const { first, weights } = filters[i];
      let e = 0;
      for (let j = 0; j < weights.length; j++) e += weights[j] * re[first + j];
      data[i] = Math.min(255, Math.max(0, Math.round(176 + 8 * Math.log(Math.max(1e-11, e)))));
    }
    return data;
  }
};
function softmax(values) {
  let peak = -Infinity, total = 0;
  for (let i = 0; i < values.length; i++) peak = Math.max(peak, values[i]);
  for (let i = 0; i < values.length; i++) total += values[i] = Math.exp(values[i] - peak);
  for (let i = 0; i < values.length; i++) values[i] /= total;
}
var phones = "SIL AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH".split(
  " "
);
function tile(dest, source, block) {
  let first = 0;
  function matrix(rows, cols, taps2) {
    for (let t = 0; t < taps2; t++) {
      let out = first;
      for (let i = 0; i < rows; i += block) {
        let offset = first + i;
        for (let j = 0; j < cols; j++, offset += rows) {
          for (let k = 0; k < block; k++) dest[out++] = source[offset + k];
        }
      }
      first += rows * cols;
    }
    dest.set(source.subarray(first, first + rows), first);
    first += rows;
  }
  for (let layer = 0; layer < 8; layer++) matrix(192, layer === 0 ? 96 : 192, layer < 2 ? 3 : 2);
  matrix(384, 192, 1);
  if (first !== dest.length) throw Error("Unexpected blocked model");
}
function acoustic(kernel2, weights) {
  const net = new WebAssembly.Instance(kernel2).exports;
  const expected = net.bytes();
  if (weights.byteLength !== expected) throw RangeError("Incompatible acoustic weights");
  const target = new Uint8Array(net.memory.buffer, net.parameters(), expected);
  const block = net.block();
  if (net.channels() !== 384 || 192 % block) throw Error("Unexpected tile");
  const aligned = weights.byteOffset % 4 ? Uint8Array.from(weights) : weights;
  tile(
    new Float32Array(target.buffer, target.byteOffset, expected / 4),
    new Float32Array(aligned.buffer, aligned.byteOffset, expected / 4),
    block
  );
  const x = new Float32Array(net.memory.buffer, net.input(), 96);
  const logits = new Float32Array(net.memory.buffer, net.output(), net.channels());
  const groups = [
    logits.subarray(0, 79),
    logits.subarray(79, 119),
    logits.subarray(119, 159),
    logits.subarray(159, 199),
    logits.subarray(199, 208)
  ];
  groups.push(
    logits.subarray(208, 287),
    logits.subarray(287, 327),
    logits.subarray(327, 367),
    logits.subarray(367, 376),
    logits.subarray(376, 384)
  );
  const mean = new Float32Array(bands);
  let dsp = new Spectrum();
  const result = {
    state: groups[0],
    late: groups[1],
    now: groups[2],
    forecast: groups[3],
    progress: groups[4]
  };
  Object.assign(result, {
    spectral: x,
    past: groups[5],
    before: groups[6],
    after: groups[7],
    elapsed: groups[8],
    remaining: groups[9]
  });
  function infer(data, rms) {
    for (let j = 0; j < bands; j++) {
      const v = (data[j] - 112) / 32;
      mean[j] += 0.015 * (v - mean[j]);
      x[j] = v;
      x[j + bands] = v - mean[j];
    }
    net.predict();
    for (const group of groups) softmax(group);
    result.rms = rms;
    return result;
  }
  return {
    reset() {
      net.reset();
      mean.fill(0);
      dsp = new Spectrum();
    },
    step(samples) {
      const data = dsp.step(samples);
      return infer(data, dsp.rms);
    }
  };
}

// src/text/spelling.js
function readTree(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(0, true) !== 1885811309) throw Error("Invalid pronunciation model");
  return (word) => {
    if (!/^[a-z]{3,}$/.test(word)) return null;
    const emitted = [];
    for (let i = 0; i < word.length; i++) {
      let pos = view.getUint32(4 * (word.charCodeAt(i) - 96), true);
      for (; ; ) {
        const test = view.getUint16(pos, true);
        if (test >= 32768) {
          const code = test - 32768;
          if (code >= 40) emitted.push(Math.floor(code / 40));
          if (code) emitted.push(code % 40);
          break;
        }
        const q = i + (test >> 5) - 4;
        const letter = q < 0 || q >= word.length ? 0 : word.charCodeAt(q) - 96;
        pos += letter === (test & 31) ? 4 : view.getUint16(pos + 2, true);
      }
    }
    return emitted.length ? Uint8Array.from(emitted) : null;
  };
}
var small = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
  " "
);
var tens = "zero ten twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
var ordinals = {
  one: "first",
  two: "second",
  three: "third",
  five: "fifth",
  eight: "eighth",
  nine: "ninth",
  twelve: "twelfth"
};
function cardinal(n) {
  if (n < 20) return [small[n]];
  if (n < 100) return n % 10 ? [tens[Math.floor(n / 10)], small[n % 10]] : [tens[n / 10]];
  const [scale, name] = n >= 1e6 ? [1e6, "million"] : n >= 1e3 ? [1e3, "thousand"] : [100, "hundred"];
  return [...cardinal(Math.floor(n / scale)), name, ...n % scale ? cardinal(n % scale) : []];
}
function numbers(key) {
  const parts = /^(\d{1,9})(st|nd|rd|th)?$/.exec(key);
  if (!parts) return [];
  const digits = parts[1], n = Number(digits);
  const general = cardinal(n);
  if (parts[2]) {
    const end = general.pop();
    const special = Object.hasOwn(ordinals, end) ? ordinals[end] : end.endsWith("y") ? end.slice(0, -1) + "ieth" : end + "th";
    return [[...general, special]];
  }
  const byDigit = Array.from(digits, (x) => small[Number(x)]);
  const oh = byDigit.map((x) => x === "zero" ? "oh" : x);
  const answers = [];
  if (digits.length === 4 && n >= 1e3 && n < 2100 && n % 1e3 !== 0) {
    const last = n % 100;
    const year = [
      ...cardinal(Math.floor(n / 100)),
      ...last >= 10 ? cardinal(last) : last > 0 ? ["oh", small[last]] : ["hundred"]
    ];
    if (n < 2e3 || n >= 2010) answers.push(year, general);
    else answers.push(general, year);
  } else if (!/^0\d/.test(digits)) answers.push(general);
  answers.push(byDigit, oh);
  return answers;
}
function extend(tree, find, fallback2, phones2) {
  const predict = readTree(tree);
  function root2(key) {
    return find(key) ?? [predict(key) ?? fallback2(key)];
  }
  const sib = /* @__PURE__ */ new Set(["S", "SH", "Z", "ZH", "JH", "CH"]);
  const unvoiced = /* @__PURE__ */ new Set(["P", "T", "K", "F", "TH"]);
  return (key) => {
    const listed = find(key);
    if (listed) return listed;
    const paths = numbers(key);
    if (paths.length) {
      const seen = /* @__PURE__ */ new Map();
      for (const words of paths) {
        const x = Uint8Array.from(words.flatMap((w) => [...root2(w)[0]]));
        seen.set(x.join("."), x);
      }
      return [...seen.values()];
    }
    if (/^[a-z]+'s$/.test(key)) {
      return root2(key.slice(0, -2)).map((base) => {
        const c = phones2[base.at(-1)];
        const more = sib.has(c) ? ["IH", "Z"] : [unvoiced.has(c) ? "S" : "Z"];
        const word = new Uint8Array(base.length + more.length);
        word.set(base);
        word.set(
          more.map((t) => phones2.indexOf(t)),
          base.length
        );
        return word;
      });
    }
    return root2(key);
  };
}

// src/text/lexicon.js
var letterNames = "EY|B IY|S IY|D IY|IY|EH F|JH IY|EY CH|AY|JH EY|K EY|EH L|EH M|EH N|OW|P IY|K Y UW|AA R|EH S|T IY|Y UW|V IY|D AH B AH L Y UW|EH K S|W AY|Z IY".split(
  "|"
);
var numberNames = "Z IH R OW|W AH N|T UW|TH R IY|F AO R|F AY V|S IH K S|S EH V AH N|EY T|N AY N".split(
  "|"
);
var rules = "tion SH AH N|tch CH|dge JH|igh AY|sh SH|ch CH|th TH|ph F|gh G|ck K|qu K W|ng NG|ai EY|oo UW|ea IY|ee IY|ie IY|er ER|or AO R|ow OW|ou AW|oi OY|ay EY|a AE|b B|c K|d D|e EH|f F|g G|h HH|i IH|j JH|k K|l L|m M|n N|o AA|p P|q K|r R|s S|t T|u AH|v V|w W|x K S|y Y|z Z".split("|").map((s) => s.split(" "));
function fallback(key) {
  let text = key.replace(/[^a-z0-9]/g, ""), units = [];
  while (text.length) {
    if (/\d/.test(text[0])) {
      units.push(...numberNames[Number(text[0])].split(" "));
      text = text.slice(1);
    } else if (key.length <= 2) {
      units.push(...letterNames[text.charCodeAt(0) - 97].split(" "));
      text = text.slice(1);
    } else {
      const [part, ...sounds] = rules.find(([prefix]) => text.startsWith(prefix));
      units.push(...sounds);
      text = text.slice(part.length);
    }
  }
  return Uint8Array.from(units.length ? units : ["AH"], (u) => phones.indexOf(u));
}
function lexicon(bytes, tree) {
  const count = new DataView(bytes.buffer, bytes.byteOffset, bytes.length).getUint32(0, true);
  if (!count || count > bytes.length / 3) throw Error("Invalid dictionary");
  const offsets = new Uint32Array(count);
  let n = 0;
  for (let i = 4; i < bytes.length; i++) if (i === 4 || !bytes[i - 1]) offsets[n++] = i;
  if (n !== count || bytes.at(-1)) throw Error("Truncated dictionary");
  function find(word) {
    let l = 0, r = count;
    while (l < r) {
      const m = l + r >> 1;
      let j = 0, i = offsets[m];
      while (j < word.length && word.charCodeAt(j) === bytes[i]) {
        j++;
        i++;
      }
      if (j === word.length && bytes[i] > 128) {
        const forms = [];
        while (bytes[i]) {
          const start = i;
          while (bytes[i] > 128) i++;
          if (i === start) throw Error("Empty pronunciation");
          forms.push(Uint8Array.from(bytes.subarray(start, i), (v) => v - 128));
          if (bytes[i] === 128) i++;
        }
        return forms;
      }
      if (j === word.length || bytes[i] < 128 && word.charCodeAt(j) < bytes[i]) r = m;
      else l = m + 1;
    }
    return null;
  }
  const pronounce = extend(tree, find, fallback, phones);
  return (source) => {
    const words = trackingWords(source);
    const cache = /* @__PURE__ */ new Map();
    const forms = words.map(({ start, end }) => {
      const key = source.slice(start, end).toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replaceAll("’", "'");
      if (!cache.has(key)) cache.set(key, pronounce(key));
      return cache.get(key);
    });
    return { words, forms };
  };
}

// src/timing/clock.js
function describe(frame, out, scale = 38) {
  let i = 0;
  for (const group of [
    frame.state,
    frame.late,
    frame.now,
    frame.progress,
    frame.past,
    frame.before,
    frame.after,
    frame.elapsed
  ]) {
    for (const p of group) out[i++] = Math.round(38 * Math.log1p(800 * p)) / scale;
  }
  return out;
}
var width = 64;
var projections = 6;
var clockInputs = projections * 9 + 7;
var bound = (x) => Math.max(-1, Math.min(1, x));
var norm = (v) => 1 / Math.sqrt(v.reduce((a, b) => a + b * b, 0) + 1e-20);
function wordKeys(module, f) {
  const l = 96 * 16, mid = l + 224 * 337;
  if (f.length !== mid + width * 225) throw Error("Incompatible boundary model");
  const { matrix } = kernel(module, f, {
    "hidden.weight": [l, [224, 336]],
    "hidden.bias": [l + 224 * 336, [224]],
    "out.weight": [mid, [width, 224]],
    "out.bias": [mid + width * 224, [width]]
  });
  const project = matrix("hidden"), read = matrix("out");
  return (forms) => {
    const start = [0], symbols = [];
    for (const form of forms) {
      for (let i = 0; i < form.length; i++) symbols.push(form[i] + (i === 0 ? 40 : 0));
      start.push(symbols.length);
    }
    const cache = [], x = new Float32Array(336);
    return (i) => {
      if (i < 0 || i >= forms.length) return;
      if (cache[i]) return cache[i];
      for (let j = 0; j <= 20; j++) {
        const sym = j === 20 ? 80 + Math.min(15, forms[i].length) : symbols[start[i] + j - 10] ?? 0;
        x.set(f.subarray(sym * 16, sym * 16 + 16), j * 16);
      }
      const h = project(x);
      for (let j = 0; j < h.length; j++) h[j] /= 1 + Math.exp(-h[j]);
      const y = read(h).slice(), a = norm(y);
      for (let j = 0; j < y.length; j++) y[j] *= a;
      return cache[i] = y;
    };
  };
}
function matching(forms, encode, model) {
  const key = encode(forms), predict = model();
  const row = new Float32Array(clockInputs);
  function match(x, center, alternate) {
    const logits = predict(x, true);
    if (alternate != null) match.alternate = read(logits, alternate).slice();
    return read(logits, center);
  }
  function read(logits, center) {
    let i = 0;
    for (let h = 0; h < projections; h++) {
      const z = logits.subarray(h * 65, h * 65 + 64), scale = 22 * norm(z);
      const silence = logits[h * 65 + 64];
      let peak = -40;
      for (let k = center - 3; k <= center + 3; k++) {
        const y = key(k);
        let s = 0;
        if (y) for (let j = 0; j < width; j++) s += z[j] * y[j];
        const v = y ? s * scale : -40;
        row[i++] = v;
        peak = Math.max(peak, v);
      }
      for (let j = i - 7; j < i; j++) row[j] = bound((row[j] - peak + 4) / 5);
      row[i++] = bound((peak - 11) / 9);
      row[i++] = bound((silence - peak) / 8);
    }
    for (let k = center - 3; k <= center + 3; k++) row[i++] = Math.min(1, (forms[k]?.length ?? 0) / 9);
    for (let j = 0; j < i; j++) row[j] = Math.round(row[j] * 126) / 126;
    return row;
  }
  return match;
}
function createClock(model, weights, module, acousticWeights, parts) {
  const encode = wordKeys(module, weights);
  return (parsed) => {
    const forms = parsed.forms.map(([v]) => v);
    const key = encode(forms);
    const make = () => matching(forms, () => key, model);
    let ear, staged = false;
    const x = new Float32Array(336);
    function branch(offset) {
      const match = make();
      function sync2(pcm, center, alternate) {
        let f;
        ear ??= acoustic(parts.kernel, acousticWeights);
        for (let i = offset || staged ? 320 : 0; i < 640; i += 160)
          f = ear.step(pcm.subarray(i, i + 160));
        staged = offset;
        const out = match(describe(f, x), center, alternate);
        sync2.frame = f;
        sync2.alternate = match.alternate;
        return out;
      }
      sync2.forms = forms;
      return sync2;
    }
    const sync = branch(false);
    sync.offset = () => branch(true);
    return sync;
  };
}

// src/alignment/pointer.js
var sigmoid2 = (v) => 1 / (1 + Math.exp(-v));
var silu2 = (v) => v * sigmoid2(v);
function layout2(bytes, meta) {
  const f = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.length / 4);
  return kernel(meta.simd, f, meta.tensors, meta.packed);
}
function flatten(forms) {
  const n = forms.length, m = forms.reduce((sum, items) => sum + items[0].length, 0);
  const symbols = new Uint8Array(m), flags = new Uint8Array(m);
  const word = new Int32Array(m), first = new Int32Array(n), progress = new Float64Array(m);
  let at = 0;
  for (let i = 0; i < n; i++) {
    first[i] = at;
    const pron = forms[i][0];
    for (let j = 0; j < pron.length; j++) {
      symbols[at] = pron[j];
      word[at] = i;
      flags[at] = Math.min(j, 6) + 7 * Math.min(pron.length - j - 1, 6);
      progress[at++] = (j + 0.5) / pron.length;
    }
  }
  return { symbols, word, flags, progress, first, n, m };
}
function textKey(meta, model, graph) {
  const { symbols, flags } = graph;
  const { d } = meta;
  const embed = meta.factor ? null : model.matrix("key");
  const temp = new Float32Array(d);
  return (j) => {
    temp.fill(0);
    for (let s = 0; s < 7; s++) {
      const symbol = s < 6 ? symbols[j - 3 + s] ?? 0 : flags[j];
      const offset = (s * 50 + symbol) * d;
      for (let u = 0; u < d; u++) temp[u] += model.emb[offset + u];
    }
    if (meta.factor) {
      for (let u = 0; u < d; u++) temp[u] *= 0.35;
      return temp;
    }
    for (let u = 0; u < d; u++) temp[u] = silu2(0.35 * temp[u]);
    return embed(temp);
  };
}
function queries(meta, model) {
  const { d } = meta;
  const embed = model.matrix("input");
  const query = model.matrix("query");
  const bias = model.matrix("level");
  const ih = model.matrix("", "memory.bias_ih_l0", "memory.weight_ih_l0");
  const hh = model.matrix("", "memory.bias_hh_l0", "memory.weight_hh_l0");
  const state = new Float32Array(2 * d), h = state.subarray(d);
  return (x) => {
    const z = embed(x);
    for (let j = 0; j < d; j++) state[j] = z[j] = silu2(z[j]);
    const a = ih(z), b = hh(h);
    for (let j = 0; j < d; j++) {
      const r = sigmoid2(a[j] + b[j]), u = sigmoid2(a[j + d] + b[j + d]);
      h[j] = u * h[j] + (1 - u) * Math.tanh(a[j + 2 * d] + r * b[j + 2 * d]);
    }
    return { q: query(state), level: bias(state) };
  };
}
function acousticQuery(meta) {
  const input = new Float32Array(meta.tensors["input.weight"][1][1]);
  return (frame) => {
    let i = 0;
    const vectors = [frame.state, frame.late, frame.now, frame.forecast, frame.progress];
    if (input.length >= 384)
      vectors.push(frame.past, frame.before, frame.after, frame.elapsed, frame.remaining);
    for (const v of vectors)
      for (let j = 0; j < v.length; j++) input[i++] = 0.6 * Math.log1p(800 * v[j]);
    if (input.length === 480) {
      input.set(frame.spectral, i);
      i += frame.spectral.length;
    }
    if (i !== input.length) throw Error("Acoustic input mismatch");
    return input;
  };
}

// src/alignment/global.js
function entire(module, bytes, meta, text, anchor, options = {}) {
  if (!meta.factor || meta.d !== meta.k * 3) throw Error("An additive text model is required");
  const { k } = meta, { m, n, first, symbols, flags, progress } = text;
  const { seed = 1e-4, power = 1, scale = 1, uniform = false } = options;
  const model = layout2(bytes, meta);
  const encode = queries(meta, model);
  const input = acousticQuery(meta);
  const wasm = new WebAssembly.Instance(module).exports;
  const { memory } = wasm;
  const offset = wasm.heap();
  const required = offset + (n + 1) * 4 + m * 2 + 16 + 8 * (m * 2 + 3 * n + 7);
  const growth = Math.ceil((required - memory.buffer.byteLength) / 65536);
  if (growth > 0) memory.grow(growth);
  let pos = offset;
  function take(type, len) {
    const start = pos;
    pos += type.BYTES_PER_ELEMENT * len;
    return new type(memory.buffer, start, len);
  }
  const indices = take(Uint32Array, n + 1);
  const padded = take(Uint8Array, m + 5);
  const tags = take(Uint8Array, m);
  pos = 8 * Math.ceil(pos / 8);
  let old = take(Float64Array, m), fresh = take(Float64Array, m);
  const mass = take(Float64Array, n);
  const gap = take(Float64Array, n), exit = take(Float64Array, n);
  const aux = take(Float64Array, 7);
  indices.set(first);
  indices[n] = m;
  padded.set(symbols, 3);
  tags.set(flags);
  if (flags.some((x) => x < 0 || x >= 50) || symbols.some((x) => x < 1 || x >= 50))
    throw RangeError("Invalid text code");
  old.fill((uniform ? 1 : 0.03) / m);
  if (!uniform) old[first[anchor]] += 0.97;
  const table = new Float32Array(memory.buffer, wasm.table(), 2 * (2 * 48 * 128 + 1));
  const scores = new Float32Array(memory.buffer, wasm.scores(), 350 * 4);
  let r = 0;
  for (const exponent of [power, scale]) {
    for (let j = -48 * 128; j <= 48 * 128; j++)
      table[r++] = Math.exp(exponent * 7 * Math.tanh(j / (7 * 128)));
  }
  const factor = 0.35 / Math.sqrt(k);
  const project = model.project(k);
  const result = { old, mass, exit, gap, peak: anchor, global: true, updated: false };
  const forget = 0.78;
  let quiet = 0, initial = true, surprise = 0;
  return (frame) => {
    const { q, level } = encode(input(frame));
    quiet = frame.state[0] > 0.8 || frame.rms < 8e-5 ? quiet + 1 : 0;
    if (quiet >= 6) {
      result.updated = false;
      return result;
    }
    project(q, level, factor, scores);
    const peak = wasm.advance(
      n,
      indices.byteOffset,
      padded.byteOffset,
      tags.byteOffset,
      old.byteOffset,
      fresh.byteOffset,
      mass.byteOffset,
      gap.byteOffset,
      exit.byteOffset,
      aux.byteOffset,
      seed / m,
      frame.state[0],
      Number(initial)
    );
    const [total, free, boundary] = aux;
    if (!(total > 0 && Number.isFinite(total))) throw Error("Invalid global mass");
    let phase = 0;
    for (let j = indices[peak]; j < indices[peak + 1]; j++) phase += progress[j] * fresh[j];
    const similarity = Math.log(aux[3] + 1e-8);
    const strength2 = Math.log(aux[5] + 1e-8);
    const response = Math.log(aux[6] + 1e-8);
    const contradiction = 0.62 * (0.35 * strength2 - similarity) - 0.58 * response - 0.25;
    surprise = Math.max(0, forget * surprise + (quiet ? 0 : Math.max(-3, Math.min(2, contradiction))));
    Object.assign(result, {
      peak,
      stable: mass[peak],
      phase: phase / mass[peak],
      boundary,
      probe: { similarity, strength: strength2, response, surprise, arrival: aux[4] },
      logGain: Math.log(total * m / free),
      updated: true,
      old: fresh,
      previous: initial ? null : old
    });
    const swap = old;
    old = fresh;
    fresh = swap;
    initial = false;
    return result;
  };
}

// src/viewport/surface.js
var channels = 32;
var quant = (x) => Math.round(120 * Math.min(1, Math.max(-1, x)));
var phone = (p) => quant(Math.log1p(800 * p) / 3.5 - 1);
function viewport(scan2, filter) {
  return (script) => {
    const locate2 = scan2(script);
    return ([a, b]) => decide(locate2(a, b), filter(b - a + 1), a, b);
  };
}
function surface(build, weights, { simd, global: module, scout: { bytes: scout, meta }, options, kernel: kernel2 }, earWeights) {
  const encode = wordKeys(simd, weights);
  return (parsed) => {
    const { forms } = parsed;
    const key = encode(forms.map(([v]) => v));
    const ear = acoustic(kernel2, earWeights);
    return (a, b) => {
      const width2 = b - a + 1;
      const text = flatten(forms.slice(a, b + 1));
      const tracker = entire(module, scout, meta, text, 0, options);
      const model = build();
      const codes = Array.from({ length: width2 }, (_, i) => key(a + i));
      const x = new Float32Array(336), values = new Float32Array(width2);
      const out = new Int8Array(width2 * channels);
      ear.reset();
      return (pcm) => {
        let frame, dp;
        for (let i = 0; i < 640; i += 160) {
          frame = ear.step(pcm.subarray(i, i + 160));
          if (i % 320) dp = tracker(frame);
        }
        const z = model(describe(frame, x), true);
        for (let h = 0; h < 6; h++) {
          const k = 65 * h;
          let norm2 = 1e-20, peak = -Infinity;
          for (let j = 0; j < 64; j++) norm2 += z[k + j] ** 2;
          const scale = 22 / Math.sqrt(norm2);
          for (let i = 0; i < width2; i++) {
            const code = codes[i];
            let dot = 0;
            for (let j = 0; j < 64; j++) dot += z[k + j] * code[j];
            peak = Math.max(peak, values[i] = dot * scale);
          }
          const silent = quant((z[k + 64] - peak) / 8);
          for (let i = 0; i < width2; i++) {
            const j = i * channels;
            out[j + h] = quant((values[i] - 8) / 11);
            out[j + h + 6] = quant((values[i] - peak + 5) / 6);
            if (h === 0 || h === 3) out[j + 12 + h / 3] = silent;
          }
        }
        for (let i = 0; i < width2; i++) {
          const phones2 = forms[i + a][0];
          let j = i * channels + 14;
          for (const p of [frame.late, frame.now, frame.forecast]) {
            out[j++] = phone(p[phones2[0]]);
            out[j++] = phone(p[phones2.at(-1)]);
          }
          const mass = dp.mass[i], ratio = 1 / (mass + 1e-9);
          out[j++] = quant(Math.log((mass + 1e-7) / (1.0000001 - mass)) / 10);
          out[j++] = quant(Math.sqrt(mass));
          out[j++] = quant(1 + Math.log((mass + 1e-7) / (dp.mass[dp.peak] + 1e-7)) / 5);
          out[j++] = quant((dp.logGain ?? 0) / 5);
          out[j++] = quant(i === dp.peak ? dp.phase ?? 0 : 0);
          out[j++] = quant(dp.gap[i] * ratio);
          out[j++] = quant(dp.exit[i] * ratio);
          out[j++] = phone(frame.state[0]);
          out[j++] = phone(frame.now[0]);
          out[j++] = phone(frame.forecast[0]);
          out[j++] = quant((phones2.length - 4) / 5);
          out[j++] = dp.updated ? 120 : 0;
        }
        return out;
      };
    };
  };
}

// src/viewport/localize.js
function localizer({
  kernel: kernel2,
  weights: audio,
  global: module,
  scout: { bytes: weights, meta },
  options
}) {
  return ({ forms }) => {
    const ear = acoustic(kernel2, audio);
    const path = (a, b) => entire(module, weights, meta, flatten(forms.slice(a, b + 1)), 0, options);
    const start = (left, right, previous) => {
      if (!Number.isInteger(left) || !Number.isInteger(right) || left < 0 || right >= forms.length || left > right)
        throw RangeError("Invalid visible interval");
      const block = forms.slice(left, right + 1);
      const pool = block.slice();
      let seed = 117;
      for (let j = 0; j < 6; j++) {
        const copy = block.slice();
        for (let k = copy.length - 1; k > 0; k--) {
          seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
          const i = seed % (k + 1);
          [copy[i], copy[k]] = [copy[k], copy[i]];
        }
        pool.push(...copy);
      }
      const locate2 = entire(module, weights, meta, flatten(pool), 0, options);
      const rival = previous == null ? null : path(Math.max(0, previous - 9), Math.min(forms.length - 1, previous + 23));
      ear.reset();
      let tick = 0;
      return (chunk) => {
        const frame = ear.step(chunk);
        if (++tick % 2) return;
        const r = locate2(frame), other = rival?.(frame);
        if (!r.updated || frame.rms < 8e-5) return;
        let support = 0;
        for (let i = 0; i < block.length; i++) support += r.mass[i];
        return {
          word: left + r.peak,
          mass: r.stable,
          gain: r.logGain,
          phase: r.phase,
          support,
          sil: frame.state[0],
          rival: other?.logGain ?? 0
        };
      };
    };
    let repeats;
    start.repeated = (a, b) => {
      if (!repeats) {
        const keys = forms.map((v) => v[0].join("."));
        const first = /* @__PURE__ */ new Map();
        repeats = new Uint8Array(keys.length);
        for (let i = 0; i + 6 <= keys.length; i++) {
          const key = keys.slice(i, i + 6).join("/");
          if (!first.has(key)) first.set(key, i);
          else if (i - first.get(key) >= 6) repeats[i] = repeats[first.get(key)] = 1;
        }
      }
      for (let i = a; i + 5 <= b; i++) if (repeats[i]) return true;
      return false;
    };
    ear.reset();
    return start;
  };
}

// src/audio/prosody.js
var SOUND = 64;
var byte = (x) => Math.round(255 * Math.max(0, Math.min(1, x)));
var signed = (x) => byte(0.5 + 0.5 * x);
var lags = [0, 3, 8, 18, 34, 62];
function prosody() {
  const ring = new Float32Array(160);
  const corr = new Float32Array(66);
  const past = Array.from({ length: 63 }, () => new Uint8Array(8));
  const out = new Uint8Array(SOUND);
  let t = 0, dc = 0, scale = 4.9, local = 4.9, variation = 0.25;
  let peak = -4, floor = -8, energy = -5, smooth = -5, sustain = 0;
  let voiced = 0, pause = 0, recent = 0, noise = 0, last = 0, prior = 0;
  return (samples) => {
    let power = 0, diff = 0, flips = 0;
    ring.copyWithin(0, 40);
    for (let i = 0; i < 40; i++) {
      let sum = 0;
      for (let j = 0; j < 4; j++) {
        const a2 = samples[4 * i + j] / 32768;
        power += a2 * a2;
        diff += (a2 - prior) ** 2;
        if (a2 < 0 !== prior < 0) flips++;
        prior = a2;
        sum += a2;
      }
      dc += 0.025 * (0.25 * sum - dc);
      ring[120 + i] = 0.25 * sum - dc;
    }
    let a = 0, b = 0;
    for (let i = 64; i < 160; i++) a += ring[i] * ring[i];
    b = a;
    let best = 0, lag = 10;
    for (let k = 1; k <= 64; k++) {
      b += ring[64 - k] ** 2 - ring[160 - k] ** 2;
      if (k < 9) continue;
      let z = 0;
      for (let j = 64; j < 160; j++) z += ring[j] * ring[j - k];
      corr[k] = z / Math.sqrt(1e-11 + Math.max(0, a * b));
      if (k < 11 || corr[k - 1] < corr[k - 2] || corr[k - 1] < corr[k]) continue;
      const here = corr[k - 1] * (1 - 25e-4 * k);
      if (here > best) {
        best = here;
        lag = k - 1;
      }
    }
    const l = corr[lag - 1], c = corr[lag], r = corr[lag + 1];
    const refined = lag + Math.min(0.5, Math.max(-0.5, 0.5 * (r - l) / Math.max(1e-6, 2 * c - l - r)));
    const pitch = Math.log(4e3 / refined);
    const log = 0.5 * Math.log(1e-10 + power / 160);
    const trust = Math.max(0, Math.min(1, 3 * (best - 0.35))) * Math.max(0, Math.min(1, log - peak + 3));
    scale += 9e-3 * trust * (pitch - scale);
    local += 0.13 * trust * (pitch - local);
    variation += 0.022 * trust * (Math.abs(pitch - scale) - variation);
    peak += (log - peak) * (log > peak ? 0.16 : 5e-3);
    floor += (log - floor) * (log < floor ? 0.12 : 7e-3);
    smooth += 0.22 * (log - smooth);
    energy += 0.022 * (log - energy);
    const loud = Math.max(0, Math.min(1, (log - floor) / Math.max(1, peak - floor)));
    pause = loud < 0.24 ? pause + 1 : 0;
    voiced += 0.1 * (trust - voiced);
    sustain = trust > 0.42 ? sustain + 1 : 0;
    recent += 0.07 * (loud - recent);
    const tilt = Math.sqrt(diff / (power + 1e-9));
    noise += 0.08 * (tilt - noise);
    const q = past[t];
    q[0] = byte(best);
    q[1] = signed((pitch - scale) * trust * 2.5);
    q[2] = signed((local - scale) * 3);
    q[3] = byte(loud);
    q[4] = signed((log - peak) / 4);
    q[5] = byte(tilt);
    q[6] = byte(flips / 95);
    q[7] = signed((log - smooth) / 2.5);
    for (let j = 0; j < lags.length; j++) out.set(past[(t + 63 - lags[j]) % 63], 8 * j);
    out[48] = signed(scale - 5);
    out[49] = signed(trust * (pitch - local) * 4);
    out[50] = byte(variation * 2.5);
    out[51] = byte(trust);
    out[52] = byte(sustain / 35);
    out[53] = byte(voiced);
    out[54] = byte(pause / 25);
    out[55] = byte(recent);
    out[56] = byte(noise);
    out[57] = signed(tilt - noise);
    out[58] = signed((smooth - energy) / 2);
    out[59] = signed((log - energy) / 3);
    out[60] = byte((peak - floor) / 8);
    out[61] = signed((log - last) / 2);
    out[62] = signed((smooth - peak) / 3);
    out[63] = signed((energy + 4) / 4);
    last = log;
    t = (t + 1) % 63;
    return out;
  };
}

// src/alignment/filter.js
var EPS = 1e-20;
var clip = (x, hi = 1) => Math.max(-hi, Math.min(hi, x));
var vowel = new Set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split(" "));
function lattice(forms, alternates = true) {
  const n = forms.length;
  let k = 0, size = 0;
  for (const variants of forms) {
    const count = alternates ? variants.length : 1;
    k += count;
    for (let j = 0; j < count; j++) size += 2 * variants[j].length;
  }
  const paths = new Int32Array(n + 1), end = new Int32Array(k), offset = new Int32Array(k);
  const share = new Float32Array(k), state = new Uint8Array(size), word = new Int32Array(size);
  const leave = new Float32Array(size), duration = new Float64Array(n);
  const first = new Uint8Array(n), last = new Uint8Array(n);
  let path = 0, at = 0;
  for (let i = 0; i < n; i++) {
    paths[i] = path;
    const variants = forms[i], count = alternates ? variants.length : 1;
    first[i] = variants[0][0];
    last[i] = variants[0].at(-1);
    let expected = 0;
    for (let j = 0; j < count; j++) {
      const pron = variants[j];
      offset[path] = at;
      share[path] = count === 1 ? 1 : j === 0 ? 0.64 : 0.36 / (count - 1);
      for (const p of pron) {
        const name = phones[p];
        const d = name === "AH" ? 5.9 : vowel.has(name) ? 9.1 : name === "S" || name === "SH" ? 8.1 : 5.8;
        if (j === 0) expected += d;
        word[at] = word[at + 1] = i;
        state[at] = 2 * p - 1;
        state[at + 1] = 2 * p;
        leave[at] = leave[at + 1] = 2 / d;
        at += 2;
      }
      end[path++] = at;
    }
    duration[i] = expected;
  }
  paths[n] = path;
  return { n, paths, end, offset, share, state, leave, word, duration, first, last };
}
function observation(prior, { temperature = 0.63, floor = 0.08, phase = 0.6 } = {}) {
  const weight = new Float64Array(79), phone3 = new Float32Array(40);
  let wet = 0, active = 0, quiet = 0;
  function step(frame) {
    const { state, now, progress, rms } = frame;
    const sil = state[0];
    let peak = 0, entropy = 0, total = 0, drift = 0;
    for (let j = 1; j < 40; j++) {
      const k = 2 * j, a = state[k - 1], b = state[k], p = a + b;
      phone3[j] = p;
      drift += Math.sqrt(p * now[j]);
      peak = Math.max(peak, p);
      entropy -= p * Math.log(p + EPS);
      const inv = 1 / Math.max(5e-3, prior[j]);
      weight[k - 1] = (floor + (p + phase * (a - b)) * inv) ** temperature;
      weight[k] = (floor + (p + phase * (b - a)) * inv) ** temperature;
      total += 0.5 * prior[j] * (weight[k - 1] + weight[k]);
    }
    const blank = (floor + sil / 0.15) ** temperature;
    const hold = rms < 8e-5 ? 1 : Math.min(0.997, sil ** 1.4);
    wet += 0.05 * (entropy - wet);
    const voiced = rms >= 8e-5 && now[0] < 0.63;
    if (voiced) {
      active++;
      quiet = 0;
    } else quiet++;
    return {
      weight,
      phone: phone3,
      now,
      late: frame.late,
      progress,
      blank,
      hold,
      peak,
      entropy,
      wet,
      voiced,
      quiet,
      active,
      drift: 1 - drift - Math.sqrt(now[0] * state[0]),
      remaining: frame.remaining,
      norm: Math.max(0.05, total + 0.15 * blank),
      sil,
      forecast: frame.forecast,
      rms
    };
  }
  return step;
}
var Filter = class {
  constructor(graph, anchor, { restart = 1e-12, omit = 25e-4, repeat = 0.02, tempo = 1, memory = 0, sync = 0 } = {}) {
    this.graph = graph;
    this.restart = restart;
    this.omit = omit;
    this.repeat = repeat;
    this.tempo = tempo;
    this.sync = sync;
    this.motion = 0.22;
    this.memory = memory;
    if (memory) {
      this.bookmark = new Float64Array(graph.n);
      this.bookmark[anchor] = 1;
    }
    const { n, state } = graph;
    this.gap = new Float64Array(n);
    this.gap[anchor] = 1;
    this.flow = new Float64Array(state.length);
    this.mass = new Float64Array(n);
    this.exit = new Float64Array(n);
    this.peak = anchor;
    this.age = 0;
    this.run = 0;
    this.origin = anchor;
    this.gain = 0;
    this.lock = 0;
    this.log = 0;
    this.quality = 0;
    this.recent = 0;
    this.boundary = 0;
    this.progress = 0;
    this.active = null;
  }
  // A sorted set of disjoint text ranges. States which leave the set must
  // disappear completely, even if the same passage is proposed again later.
  restrict(indices, enabled) {
    if (this.memory) throw Error("Dense memory cannot be used with a sparse path");
    const { paths, offset, end } = this.graph;
    if (this.active)
      for (const i of this.active) {
        if (enabled[i]) continue;
        this.flow.fill(0, offset[paths[i]], end[paths[i + 1] - 1]);
        this.gap[i] = this.mass[i] = this.exit[i] = 0;
      }
    this.active = indices;
  }
  step(obs) {
    const { weight, blank, hold, norm: norm2 } = obs;
    if (hold >= 0.996) return;
    const { n, paths, share, offset, end, state, leave } = this.graph;
    const { flow, gap, mass, exit } = this;
    let tempo = this.tempo;
    if (this.sync) {
      this.motion += 0.04 * (obs.drift - this.motion);
      const delta = obs.remaining ? 4 * (obs.remaining[1] + 0.5 * obs.remaining[2]) - 0.68 : 2.1 * (obs.drift - 0.19);
      tempo *= Math.max(0.36, Math.min(1.96, 1 + this.sync * (delta + 0.8 * (this.motion - 0.2))));
    }
    let total = 0, spoken = 0, best = -1, peak = 0, boundary = 0;
    const still = 0.83 * hold * blank;
    const advance = 1 - hold;
    const active = this.active, count = active?.length ?? n;
    for (let z = 0; z < count; z++) {
      const i = active ? active[z] : z;
      let sum = 0, finish = 0;
      const b = gap[i] * blank;
      gap[i] = b;
      for (let j = paths[i]; j < paths[i + 1]; j++) {
        let arrive = 0;
        for (let k = offset[j]; k < end[j]; k++) {
          const prev = flow[k];
          const amount = prev * weight[state[k]] * advance;
          const next = amount * leave[k] * tempo;
          const held = prev * still;
          flow[k] = amount - next + held + arrive;
          arrive = next;
          sum += amount + held;
        }
        finish += arrive;
      }
      exit[i] = finish;
      mass[i] = sum;
      if (sum > peak) {
        peak = sum;
        best = i;
      }
      total += b + sum;
      spoken += sum;
      boundary += finish;
    }
    if (!(total > 1e-100)) throw Error("No paths");
    const inv = 1 / total;
    const { restart, repeat, omit } = this;
    const gapExit = 0.38 * advance + 0.02;
    const mix = restart * advance;
    const recall = this.memory * advance;
    const seed = mix / count, retained = (1 - mix - recall) * inv;
    if (!active) for (let k = 0; k < flow.length; k++) flow[k] *= retained;
    for (let z = count - 1; z >= 0; z--) {
      const i = active ? active[z] : z;
      const more = active ? active[z + 1] === i + 1 : i < n - 1;
      const before = active ? active[z - 1] === i - 1 : i > 0;
      const skip = active ? active[z - 2] === i - 2 : i > 1;
      const entering = exit[i] * (more ? repeat : 1) + (before ? exit[i - 1] * (1 - repeat - (more ? omit : 0)) : 0) + (skip ? exit[i - 2] * omit : 0);
      let start = (gap[i] * gapExit + 0.65 * entering) * retained + seed;
      if (recall) {
        const p = this.bookmark;
        start += recall * (0.37 * p[i] + 0.48 * (p[i - 1] ?? 0) + 0.15 * (p[i + 1] ?? 0) + (i === 0 ? 0.15 * p[0] : 0) + (i === n - 1 ? 0.48 * p[n - 1] : 0));
      }
      gap[i] = (gap[i] * (1 - gapExit) + 0.35 * entering) * retained;
      mass[i] *= inv;
      exit[i] *= inv;
      for (let j = paths[i]; j < paths[i + 1]; j++) {
        if (active) for (let k = offset[j]; k < end[j]; k++) flow[k] *= retained;
        flow[offset[j]] += start * share[j];
      }
    }
    this.gain = Math.log(total / norm2);
    this.boundary = boundary * inv;
    this.occupied = spoken * inv;
    this.log += 0.075 * (this.gain - this.log);
    this.quality += 0.02 * (this.gain - this.quality);
    this.recent += 0.12 * (this.occupied - this.recent);
    this.lock = peak / (spoken + EPS);
    if (best < 0 || spoken * inv < 0.01) return;
    if (recall && this.lock > 0.54 && obs.voiced && this.log > -0.08) {
      const strength2 = 0.016;
      for (let i = 0; i < n; i++) this.bookmark[i] *= 1 - strength2;
      this.bookmark[best] += strength2;
    }
    if (best !== this.peak && best !== this.peak + 1) {
      this.origin = best;
      this.run = 0;
    }
    this.run++;
    this.age = best === this.peak ? this.age + 1 : 1;
    this.peak = best;
    let position = 0, denom = 0;
    for (let j = paths[best]; j < paths[best + 1]; j++) {
      const length = end[j] - offset[j];
      for (let k = offset[j]; k < end[j]; k++) {
        position += flow[k] * (k - offset[j] + 0.5) / length;
        denom += flow[k];
      }
    }
    this.progress = position / (denom + EPS);
  }
  blend(other, rate) {
    if (this.active) {
      const { paths, offset, end } = this.graph;
      for (const i of this.active) {
        this.gap[i] += rate * (other.gap[i] - this.gap[i]);
        for (let j = offset[paths[i]]; j < end[paths[i + 1] - 1]; j++)
          this.flow[j] += rate * (other.flow[j] - this.flow[j]);
      }
      return;
    }
    for (const field of ["gap", "flow"]) {
      const x = this[field], y = other[field];
      for (let i = 0; i < x.length; i++) x[i] += rate * (y[i] - x[i]);
    }
  }
};
function align2(forms, anchor, prior, options, restrict, prepared) {
  const graph = prepared.lattice ??= lattice(forms, options.alternates);
  const slow = new Filter(graph, anchor, { restart: 1e-24, ...options.slow });
  const fast = new Filter(graph, anchor, { restart: 1e-5, omit: 0.01, ...options.fast });
  const observe2 = observation(prior, options);
  let ratio = 0, diff = 0, age = 0, mixAge = 500;
  return (frame) => {
    const obs = observe2(frame);
    restrict(slow, fast, obs);
    slow.step(obs);
    fast.step(obs);
    const distance = fast.peak - slow.peak;
    const apart = Math.abs(distance) > 1;
    if (obs.hold < 0.996) {
      ratio = clip(0.966 * ratio + fast.gain - slow.gain, 20);
      diff = apart ? Math.min(diff + 1, 100) : Math.max(0, diff - 3);
      age++;
      mixAge++;
      if (apart && diff >= 6 && fast.run >= 8 && fast.lock > 0.65 && ratio > 3) {
        slow.blend(fast, 1e-3);
        mixAge = 0;
        ratio = 0;
      }
    }
    return { slow, fast, obs, graph, age, ratio, diff, mixAge, anchor };
  };
}

// src/alignment/sparse-pointer.js
function sparsePointer(bytes, meta, text, anchor, options = {}) {
  const { k } = meta, { m, n, word, progress, first } = text;
  const { seed = 1e-4, power = 1, scale = 1, history: history2 = 22, weight = 0.55, capacity = 3072 } = options;
  const model = layout2(bytes, meta);
  const embed = textKey(meta, model, text);
  const encode = queries(meta, model);
  const input = acousticQuery(meta);
  const factor = 1 / Math.sqrt(k);
  const mass = new Float64Array(n), alpha = new Float64Array(m);
  const enabled = new Uint8Array(n);
  const keys = /* @__PURE__ */ new Map();
  const past = [];
  let quiet = 0, words = [], range = [], live = null;
  const previous = { peak: anchor, mass, old: alpha, updated: false };
  function key(i) {
    let v = keys.get(i);
    if (!v) {
      v = embed(i).slice();
      keys.set(i, v);
      if (keys.size > capacity) keys.delete(keys.keys().next().value);
    }
    return v;
  }
  function dot(q, level, v, j) {
    let sum = 0;
    for (let y = j * k, stop2 = y + k; y < stop2; y++) sum += q[y] * v[y];
    return Math.fround(7 * Math.tanh((sum * factor + level[j]) / 7));
  }
  const tmp = { sum: 0, free: 0 };
  function apply({ q, level, leak }, a, b, norm2, warm) {
    let one = 0, two = 0, three = 0;
    for (let j = a; j < b; j++) {
      const old = alpha[j], v = key(j);
      const stay = Math.exp(dot(q, level, v, 0) * power);
      const move = 0.32 * Math.exp(dot(q, level, v, 1) * power);
      const reset = Math.exp(dot(q, level, v, 2) * scale);
      const out = stay * old + move * (one + 0.04 * two + 3e-3 * three) + reset * leak;
      three = two;
      two = one;
      one = old;
      if (warm) {
        alpha[j] = Math.min(8, out * norm2);
      } else {
        alpha[j] = out;
        mass[word[j]] += out;
        tmp.sum += out;
        tmp.free += stay + move;
      }
    }
  }
  function replace(active) {
    for (const i of active) enabled[i] = 2;
    for (const i of words) {
      if (enabled[i] === 2) {
        enabled[i] = 1;
        continue;
      }
      enabled[i] = 0;
      alpha.fill(0, first[i], first[i + 1] ?? m);
      mass[i] = 0;
    }
    const fresh = [];
    range = [];
    let count = 0;
    for (const i of active) {
      const a = first[i], b = first[i + 1] ?? m;
      if (range.length && range.at(-1)[1] === a) range.at(-1)[1] = b;
      else range.push([a, b]);
      count += b - a;
      if (enabled[i] === 2) {
        if (fresh.length && fresh.at(-1)[1] === a) fresh.at(-1)[1] = b;
        else fresh.push([a, b]);
        enabled[i] = 1;
      }
    }
    if (!live) {
      for (const [a, b] of range) alpha.fill(0.03 / count, a, b);
      alpha[first[anchor]] += 0.97;
    } else if (history2 && weight) {
      for (const [a, b] of fresh) {
        if (b - a < 10) continue;
        for (const step of past) apply(step, a, b, step.norm, true);
        for (let j = a; j < b; j++) alpha[j] *= weight;
      }
    }
    live = { count };
    words = active;
  }
  return (frame, active) => {
    const { q, level } = encode(input(frame));
    quiet = frame.state[0] > 0.8 || frame.rms < 8e-5 ? quiet + 1 : 0;
    if (quiet >= 6) {
      previous.updated = false;
      return previous;
    }
    if (words !== active) replace(active);
    for (const i of active) mass[i] = 0;
    tmp.sum = tmp.free = 0;
    const leak = seed / live.count;
    const step = { q, level, leak };
    for (const [a, b] of range) apply(step, a, b, 1, false);
    const { sum, free } = tmp;
    if (!(sum > 0 && Number.isFinite(sum))) throw Error("Pointer mass");
    let peak = 0, best = anchor;
    for (const i of words) {
      if (mass[i] > peak) {
        peak = mass[i];
        best = i;
      }
      mass[i] /= sum;
    }
    let phase = 0;
    for (const [a, b] of range) {
      for (let i = a; i < b; i++) {
        if (word[i] === best) phase += progress[i] * alpha[i];
        alpha[i] /= sum;
      }
    }
    if (history2) {
      past.push({ q: q.slice(), level: level.slice(), leak, norm: 1 / sum });
      if (past.length > history2) past.shift();
    }
    Object.assign(previous, {
      peak: best,
      stable: peak / sum,
      phase: phase / peak,
      updated: true,
      ranges: range,
      words,
      logGain: Math.log(sum * live.count / free)
    });
    return previous;
  };
}

// src/alignment/edges.js
var EDGE_SIZE = 42;
var CODE = 16;
var KEY = 96;
var WIDTH = 128;
function silu3(x) {
  for (let i = 0; i < x.length; i++) x[i] /= 1 + Math.exp(-x[i]);
  return x;
}
function contextWindow(forms, i) {
  const before = forms[i - 1]?.[0], now = forms[i][0], next = forms[i + 1]?.[0];
  const result = new Uint8Array(CODE);
  if (before) result.set(before.subarray(-4), 4 - Math.min(4, before.length));
  result.set(now.subarray(0, 6), 4);
  result.set(now.subarray(-2), 12 - Math.min(2, now.length));
  if (next) result.set(next.subarray(0, 4), 12);
  return result;
}
function edges(bytes, meta, forms) {
  const { matrix } = layout2(bytes, meta);
  const params = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 4);
  const variables = meta.tensors;
  const table = params.subarray(variables["phones.weight"][0]);
  const input = matrix("input");
  const inputs = acousticQuery(meta);
  const layers = meta.taps.map((lags2, i) => {
    const predict = matrix("past." + i);
    const data = new Float32Array(WIDTH * lags2.length);
    const trace = Array.from({ length: Math.max(...lags2) + 1 }, () => new Float32Array(WIDTH));
    let now = 0;
    return (x) => {
      trace[now].set(x);
      for (let k = 0; k < lags2.length; k++)
        data.set(trace[(now + trace.length - lags2[k]) % trace.length], k * WIDTH);
      const y = predict(data);
      for (let j = 0; j < WIDTH; j++) y[j] += 0.55 * x[j];
      now = (now + 1) % trace.length;
      return silu3(y);
    };
  });
  const audio = matrix("audio"), code = matrix("code"), text = matrix("text");
  const fuse = matrix("fuse"), output = matrix("output");
  const embedding = new Float32Array(CODE * 8), mixed = new Float32Array(KEY * 2);
  const keys = /* @__PURE__ */ new Map();
  let sound, frameNumber = 0;
  function encode(phones2) {
    for (let j = 0; j < CODE; j++) {
      const offset = phones2[j] * 8;
      for (let k = 0; k < 8; k++) embedding[8 * j + k] = table[offset + k];
    }
    return text(silu3(code(embedding)));
  }
  function hear(x) {
    frameNumber++;
    let h = silu3(input(x));
    for (const layer of layers) h = layer(h);
    sound = audio(h);
  }
  function combine(v) {
    for (let j = 0; j < KEY; j++) {
      mixed[j] = v[j] * sound[j];
      mixed[j + KEY] = v[j] + sound[j];
    }
    const scores = output(silu3(fuse(mixed)));
    if (scores.length !== EDGE_SIZE) throw Error("Relative time head shape");
    for (let j = 0; j < scores.length; j += 6) softmax(scores.subarray(j, j + 6));
    return scores;
  }
  function at(i) {
    let key = keys.get(i);
    if (!key) {
      key = { vector: encode(contextWindow(forms, i)).slice() };
      if (keys.size >= 96) keys.delete(keys.keys().next().value);
      keys.set(i, key);
    }
    if (!meta.shared) return combine(key.vector);
    if (key.stamp !== frameNumber) {
      key.scores ??= new Float32Array(EDGE_SIZE);
      key.scores.set(combine(key.vector));
      key.stamp = frameNumber;
    }
    return key.scores;
  }
  function step(frame) {
    hear(inputs(frame));
    return at;
  }
  return { step, hear, encode, combine };
}

// src/alignment/branches.js
function equal(x, y) {
  if (!x || !y || x.length !== y.length) return false;
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
  return true;
}
function conserve(buffer, from, to, length, ratio) {
  for (let i = 0; i < length; i++) {
    const x = buffer[from + i], y = buffer[to + i];
    if (y >= ratio * x) continue;
    const sum = x + y;
    const primary = sum / (1 + ratio);
    buffer[from + i] = primary;
    buffer[to + i] = sum - primary;
  }
}
function branches(forms, text, { ratio = 0.18, span = 1, classic = true } = {}) {
  if (!(ratio > 0 && ratio <= 1 && Number.isInteger(span) && span >= 0 && span <= 6))
    throw Error("Bad ambiguity reserve");
  function same(a, b) {
    return equal(forms[a]?.[0], forms[b]?.[0]);
  }
  function copy(w, other, pointer, lattice2) {
    const length = forms[w][0].length;
    if (pointer?.updated && (!pointer.words || pointer.words.includes(w) && pointer.words.includes(other)))
      conserve(pointer.old, text.first[w], text.first[other], length, ratio);
    if (!classic || !lattice2) return;
    const { graph, active, flow, gap } = lattice2;
    if (active && (!active.includes(w) || !active.includes(other))) return;
    conserve(gap, w, other, 1, ratio);
    conserve(flow, graph.offset[graph.paths[w]], graph.offset[graph.paths[other]], 2 * length, ratio);
  }
  return (output, pointer, lattice2) => {
    if (!output.alternatives) return;
    const w = output.display;
    for (const other of output.alternatives) {
      let j = 0;
      while (j <= span && same(w + j + 1, other + j + 1)) j++;
      if (j > span || !same(w, other)) continue;
      for (let k = 0; k <= j; k++) copy(w + k, other + k, pointer, lattice2);
    }
  };
}

// src/alignment/dual.js
function phoneTrack(graph, text, anchor, sparse) {
  const track2 = new Filter(graph, anchor);
  const { word, m, first } = text;
  const age = new Float32Array(m);
  let last = anchor, prior = [];
  return (z, frame, obs) => {
    track2.distribution = null;
    if (!z) return track2;
    const result = sparse(frame, z);
    if (!result.updated) return track2;
    track2.distribution = result;
    const w = result.peak;
    track2.occupied = 1 - obs.sil;
    track2.probe = result.probe;
    track2.mass = result.mass;
    track2.lock = result.stable;
    track2.progress = result.phase;
    if (w !== last && w !== last + 1) {
      track2.origin = w;
      track2.run = 0;
    }
    track2.age = w === last ? track2.age + 2 : 1;
    track2.run += 2;
    track2.peak = w;
    track2.gain = 0.5 * result.logGain;
    track2.log += 0.145 * (track2.gain - track2.log);
    track2.quality += 0.04 * (track2.gain - track2.quality);
    track2.recent += 0.22 * (track2.occupied - track2.recent);
    if (result.global) {
      track2.gap = result.gap;
      track2.exit = result.exit;
      track2.boundary = result.boundary;
      for (let j = first[w], end = first[w + 1] ?? m; j < end; j++) {
        const p = result.old[j];
        const shift = p / (Math.fround(result.previous?.[j] ?? 0) + p + 1e-4);
        track2.flow[2 * j] = p * shift;
        track2.flow[2 * j + 1] = p * (1 - shift);
      }
      last = w;
      return track2;
    }
    let boundary = 0;
    {
      for (const w2 of prior) track2.gap[w2] = track2.exit[w2] = 0;
      prior = result.words;
    }
    for (const [a, b] of result.ranges ?? [[0, m]])
      for (let j = a; j < b; j++) {
        const p = result.old[j];
        const shift = p / (age[j] + p + 1e-4);
        age[j] = p;
        track2.flow[2 * j] = p * shift;
        track2.flow[2 * j + 1] = p * (1 - shift);
        if (j + 1 === m || word[j + 1] !== word[j]) {
          track2.exit[word[j]] = p * (1 - shift) * 0.42;
          boundary += track2.exit[word[j]];
        }
        if (first[word[j]] === j) track2.gap[word[j]] = p * obs.sil;
      }
    track2.boundary = boundary;
    last = w;
    return track2;
  };
}
function disagreement(diff, slow, fast, hold) {
  if (hold >= 0.996) return diff;
  return Math.abs(slow.peak - fast.peak) > 1 ? Math.min(100, diff + 1) : Math.max(0, diff - 3);
}
function dual({ weights, meta, edge, scout }, forms, anchor, prior, config, restrict, prepared) {
  const baseline = align2(forms, anchor, prior, config, restrict, prepared);
  const text = prepared.text ??= flatten(forms), graph = prepared.main ??= lattice(forms, false);
  const learned = phoneTrack(
    graph,
    text,
    anchor,
    sparsePointer(weights, meta, text, anchor, config.pointer.neural)
  );
  const full = phoneTrack(
    graph,
    text,
    anchor,
    entire(scout.module, scout.bytes, scout.meta, text, anchor, config.scout.neural)
  );
  const reserve = branches(forms, text, config.reserve), relative = edges(edge.bytes, edge.meta, forms);
  let seen = 0, diff = 0;
  return (frame) => {
    const h = baseline(frame);
    h.edge = relative.step(frame);
    const tick = ++seen % 2 === 0;
    const primary = learned(tick ? h.slow.active : null, frame, h.obs);
    h.scout = full(tick, frame, h.obs);
    restrict.guide = h.scout.peak;
    restrict.focus = primary.peak;
    const lattice2 = h.slow;
    h.feedback = (output) => reserve(output, primary.distribution, lattice2);
    h.fast = lattice2;
    h.slow = primary;
    h.diff = diff = disagreement(diff, h.slow, h.fast, h.obs.hold);
    h.ratio = (h.fast.quality - h.slow.quality) * 5;
    return h;
  };
}

// src/alignment/coarse.js
function scan(forms, {
  stride = 4,
  scale = 0.84,
  restart = 1e-6,
  top = 3,
  speed = 1,
  uncertain = 0.48,
  confidence = 0.7
} = {}) {
  const n = forms.length;
  const size = forms.reduce((s, w) => s + w[0].length, 0);
  const symbols = new Uint8Array(size), pos = new Int32Array(size);
  const begin = new Int32Array(n);
  const prior = new Float32Array(40), like = new Float32Array(40);
  const hold = new Float32Array(40), leave = new Float32Array(40);
  let m = 0;
  for (let i = 0; i < n; i++) {
    begin[i] = m;
    for (const p2 of forms[i][0]) {
      symbols[m] = p2;
      pos[m++] = i;
    }
  }
  const p = new Float32Array(m).fill(1 / m);
  const best = new Float64Array(top), where = new Int32Array(top);
  let frames = 0, normalizer = 1;
  prior.fill(1);
  return (obs) => {
    if (obs.sil > 0.84 || obs.hold >= 0.97) return null;
    for (let i = 1; i < 40; i++) {
      const x = obs.weight[i * 2 - 1], y = obs.weight[i * 2];
      prior[i] *= 0.5 * (x + y);
    }
    if (++frames < stride) return null;
    for (let i = 1; i < 40; i++) {
      like[i] = prior[i] ** scale;
      prior[i] = 1;
      const phase = obs.weight[2 * i] - obs.weight[2 * i - 1];
      const out = Math.max(0.16, Math.min(0.87, 0.144 * stride * speed + uncertain * phase));
      hold[i] = (1 - out) * like[i];
      leave[i] = out;
    }
    frames = 0;
    let total = 0, one = 0, two = 0;
    const seed = restart / m;
    best.fill(0);
    for (let i = 0; i < m; i++) {
      const symbol = symbols[i], previous = p[i] * normalizer;
      const value = previous * hold[symbol] + (0.89 * one + 0.11 * two + seed) * like[symbol];
      two = one;
      one = previous * leave[symbol];
      p[i] = value;
      total += value;
      if (value <= best[top - 1]) continue;
      let j = top - 1;
      while (j > 0 && value > best[j - 1]) {
        best[j] = best[j - 1];
        where[j] = where[j - 1];
        j--;
      }
      best[j] = value;
      where[j] = i;
    }
    if (!(total > 0 && Number.isFinite(total))) throw Error("Invalid coarse path");
    normalizer = 1 / total;
    const result = [];
    for (let k = 0; k < top; k++) {
      const i = where[k], w = pos[i];
      if (best[k] === 0 || result.some((x) => x.pos === w)) continue;
      result.push({
        pos: w,
        offset: i - begin[w],
        score: Math.min(14, 5 + confidence * Math.log(1 + best[k] * normalizer * m))
      });
    }
    return result;
  };
}

// src/alignment/regions.js
function history(forms, { depth = 86, budget = 3, penalty = 10, trust = 19, width: width2 = 6 }) {
  const past = [];
  let latest = null;
  function remember(slow, fast, obs) {
    if (latest) {
      latest.slow = slow.gain;
      latest.fast = fast.gain;
      past.push(latest);
      if (past.length > depth) past.shift();
    }
    latest = obs.hold < 0.996 ? {
      weight: obs.weight.slice(),
      hold: obs.hold,
      blank: obs.blank,
      norm: obs.norm,
      drift: obs.drift,
      remaining: obs.remaining?.slice()
    } : null;
  }
  function verify(pos) {
    const a = Math.max(0, pos - width2), b = Math.min(forms.length, pos + 4);
    const graph = lattice(forms.slice(a, b));
    const test = new Filter(graph, 0, { restart: 1e-5, omit: 0.01 });
    test.gap.fill(0.42 / graph.n);
    test.flow.fill(0.58 / test.flow.length);
    let slow = 0, fast = 0;
    for (const obs of past) {
      test.step(obs);
      slow += test.gain - obs.slow;
      fast += test.gain - obs.fast;
    }
    return { a, b, slow, fast, test, center: pos };
  }
  function inject(path, segment, margin) {
    if (margin < -11) return;
    const { a, b, test } = segment;
    const gain = Math.exp(Math.min(4, margin));
    const off = path.graph.offset[path.graph.paths[a]];
    for (let i = a; i < b; i++) path.gap[i] += gain * test.gap[i - a];
    for (let i = 0; i < test.flow.length; i++) path.flow[off + i] += gain * test.flow[i];
  }
  const check = (fresh, slow, fast) => {
    if (past.length < 10 || !fresh.length) return;
    const matches = fresh.slice(0, budget).map(verify);
    for (const row of matches) {
      if (Math.abs(row.test.peak + row.a - row.center) > width2) continue;
      inject(fast, row, row.fast - penalty);
      inject(slow, row, row.slow - trust);
    }
  };
  return { remember, check };
}
function regions(forms, { cluster = 5, wing = 7, near = 30, period = 5, radius = 4, restore, coarse }) {
  const n = forms.length;
  const scanner = scan(forms, coarse);
  const trace = history(forms, restore);
  const enabled = new Uint8Array(n);
  let islands = [], priorList = [], t = 0;
  function restrict(slow, fast, obs) {
    t++;
    if (obs.hold < 0.996) trace.remember(slow, fast, obs);
    const current = scanner(obs);
    const tick = (t - 1) % period === 0;
    if (!tick && !current) return;
    const offers = current ?? [];
    for (const r of islands) r.strength *= 0.81;
    for (const { pos, score } of offers) {
      const quality = Math.min(8, Math.max(0.15, score - 3.6));
      let track2 = islands.find((x) => Math.abs(x.pos - pos) <= radius);
      if (!track2) {
        track2 = { pos, strength: 0, birth: t };
        islands.push(track2);
      }
      track2.pos = pos;
      track2.strength += quality;
      track2.seen = t;
    }
    islands = islands.filter((r) => r.strength > 0.05 && t - r.seen < 125).sort((a, b) => b.strength - a.strength).slice(0, cluster);
    const fresh = islands.filter((r) => !enabled[r.pos] && r.seen === t).map((r) => r.pos);
    const active = [];
    for (const j of priorList) enabled[j] = 0;
    function add(center, left, right) {
      const end = Math.min(n, center + right + 1);
      for (let j = Math.max(0, center - left); j < end; j++) {
        if (!enabled[j]) {
          enabled[j] = 1;
          active.push(j);
        }
      }
    }
    add(slow.peak, near, near);
    add(fast.peak, wing, wing);
    if (restrict.focus != null) add(restrict.focus, 16, 16);
    if (restrict.guide != null) add(restrict.guide, wing, wing);
    for (const r of islands) add(r.pos, wing, wing);
    active.sort((a, b) => a - b);
    slow.restrict(active, enabled);
    fast.restrict(active, enabled);
    priorList = active;
    if (obs.hold < 0.996) trace.check(fresh, slow, fast);
  }
  return restrict;
}

// src/alignment/ambiguity.js
var empty = Object.freeze([]);
function buildIndex(forms, width2) {
  const n = forms.length;
  const ids = new Uint32Array(n);
  const labels = /* @__PURE__ */ new Map();
  for (let i = 0; i < n; i++) {
    const signature = forms[i][0].join(".");
    if (!labels.has(signature)) labels.set(signature, labels.size + 1);
    ids[i] = labels.get(signature);
  }
  const next = new Int32Array(n).fill(-1);
  const head = /* @__PURE__ */ new Map();
  function hash(j) {
    let value = 1;
    for (let k = j; k < j + width2; k++) value = Math.imul(value, 65599) + ids[k] | 0;
    return value;
  }
  for (let i = n - width2; i >= 0; i--) {
    const key = hash(i);
    next[i] = head.get(key) ?? -1;
    head.set(key, i);
  }
  return { n, ids, next, head, hash };
}
function aliases(forms, { width: width2 = 4, history: history2 = 48, limit = 4, absence = 1050, overlap = false, settle = 0 } = {}, prepared = {}) {
  if (width2 < 2 || limit < 1 || history2 < width2) throw RangeError("Invalid duplicate search");
  const { n, ids, next, head, hash } = prepared.aliases ??= buildIndex(forms, width2);
  let start = -1, last = -1, seen = -Infinity, prior = empty, ambiguousAt = -Infinity;
  function matches(w) {
    if (n < width2) return empty;
    const first = Math.min(n - width2, Math.max(start, w - width2 + 1));
    const stop2 = overlap ? Math.max(0, w - width2 + 1) : first;
    const edge = Math.max(start, w - history2 + 1);
    const alternatives = [];
    for (let left = first; left >= stop2; left--) {
      search: for (let j = head.get(hash(left)) ?? -1; j >= 0; j = next[j]) {
        if (j === left) continue;
        const offset = j - left;
        if (edge + offset < 0 || alternatives.includes(w + offset)) continue;
        for (let i = Math.min(left, edge); i < left + width2; i++) {
          if (ids[i] !== ids[i + offset]) continue search;
        }
        alternatives.push(w + offset);
        if (alternatives.length >= limit) return Object.freeze(alternatives);
      }
    }
    return alternatives.length ? Object.freeze(alternatives) : empty;
  }
  return (r, ms) => {
    const w = r.display;
    if (w === null) return r;
    const reset = ms - seen > absence || w < last || w > last + 2;
    if (reset) start = w;
    if (reset || w !== last) prior = matches(w);
    last = w;
    seen = ms;
    if (prior.length) {
      ambiguousAt = ms;
      return { ...r, state: "ambiguous", evidence: false, alternatives: prior };
    }
    return ms - ambiguousAt < settle ? { ...r, state: "held", evidence: false } : r;
  };
}

// src/alignment/occurrences.js
var SLOTS = 8;
var SIZE = 56;
var slotSize = (cfg) => SIZE + (cfg?.edge ? EDGE_SIZE : 0) + (cfg?.scout ? 12 : 0);
function slot(s, a, b, n) {
  const i = (s < 4 ? a : b) + s % 4 - 1;
  if (i < 0 || i >= n || s >= 4 && i >= a - 1 && i <= a + 2) return -1;
  return i;
}
var byte2 = (x) => Math.max(0, Math.min(255, Math.round(255 * x)));
var prob = (x) => byte2(Math.sqrt(x ?? 0));
function secondCenter({ slow, fast, scout }) {
  return scout && Math.abs(slow.peak - scout.peak) > 1 ? scout.peak : fast.peak;
}
function describe2(h, late, dest, offset = 0) {
  const { slow, fast, graph: g, anchor, obs } = h;
  const size = slotSize(h);
  const other = secondCenter(h);
  const pathsToMeasure = h.scout ? [slow, fast, h.scout] : [slow, fast];
  const { n, first, last, paths, offset: start, end, state } = g;
  for (let s = 0; s < SLOTS; s++) {
    let k = offset + s * size;
    const i = slot(s, slow.peak, other, n);
    if (i < 0) {
      dest.fill(0, k, k + size);
      continue;
    }
    dest[k++] = 255;
    dest[k++] = byte2(g.duration[i] / 75);
    dest[k++] = i === anchor ? 255 : 0;
    dest[k++] = i === n - 1 ? 255 : 0;
    for (const path of pathsToMeasure) {
      const d = i - path.peak;
      dest[k++] = prob(path.mass[i]);
      dest[k++] = prob(path.mass[i - 1]);
      dest[k++] = prob(path.mass[i + 1]);
      dest[k++] = prob(path.gap[i]);
      dest[k++] = prob(path.exit[i] * 3);
      dest[k++] = prob(path.exit[i - 1] * 3);
      dest[k++] = byte2(1 + 0.0625 * Math.log(path.mass[i] + 1e-9));
      dest[k++] = byte2(0.5 + 0.125 * d);
      dest[k++] = d === 0 ? 255 : 0;
      dest[k++] = Math.abs(d) <= 2 ? byte2(path.lock) : 0;
      dest[k++] = d === 0 ? byte2(path.progress) : 0;
      dest[k++] = d === 0 ? byte2(path.age / g.duration[i]) : 0;
    }
    const j = paths[i], a = start[j], b = end[j];
    const u = state[Math.min(a + 2, b - 1)] + 1 >> 1;
    const v = state[Math.max(a, b - 3)] + 1 >> 1;
    const mid = state[a + (b - a >> 1)] + 1 >> 1;
    for (const ph of [last[i - 1], first[i], u, mid, v, last[i], first[i + 1]]) {
      dest[k++] = prob(late[ph]);
      dest[k++] = prob(obs.phone[ph]);
      dest[k++] = prob(obs.now[ph]);
      dest[k++] = prob(obs.forecast[ph]);
    }
    if (h.edge) {
      const scores = h.edge(i);
      for (let j2 = 0; j2 < scores.length; j2++) dest[k++] = prob(scores[j2]);
    }
    if (k !== offset + (s + 1) * size) throw Error("Occurrence feature layout");
  }
  return dest;
}

// src/alignment/choice.js
var sigmoid3 = (x) => 1 / (1 + Math.exp(-x));
function silu4(v) {
  for (let i = 0; i < v.length; i++) v[i] *= sigmoid3(v[i]);
  return v;
}
function choice(bytes, meta) {
  const { lags: lags2, heads = 3, slotWidth: SIZE2 = SIZE } = meta;
  const model = layout2(bytes, meta);
  const input = model.matrix("input");
  const ih = model.matrix("", "memory.bias_ih_l0", "memory.weight_ih_l0");
  const hh = model.matrix("", "memory.bias_hh_l0", "memory.weight_hh_l0");
  const read = model.matrix("readout");
  const ctx = model.matrix("context");
  const measure = model.matrix("measure");
  const fuse = model.matrix("fuse");
  const score = model.matrix("score");
  const state = new Float32Array(80 + 64), memory = state.subarray(80);
  const local = new Float32Array(SIZE2), taps2 = new Float32Array((lags2.length + 1) * 20);
  const output = new Float32Array(heads * 11);
  const tape = Array.from({ length: 1 + Math.max(0, ...lags2) }, () => ({
    a: -10,
    b: -10,
    keys: Array.from({ length: SLOTS }, () => new Float32Array(20))
  }));
  let t = 0;
  return (features2, grid, a, b) => {
    if (grid?.length !== SIZE2 * SLOTS) throw Error("Expected occurrence measurements");
    const z = silu4(input(features2));
    state.set(z);
    const left = ih(z), right = hh(memory);
    for (let i = 0; i < 64; i++) {
      const r = sigmoid3(left[i] + right[i]), u = sigmoid3(left[i + 64] + right[i + 64]);
      memory[i] = u * memory[i] + (1 - u) * Math.tanh(left[i + 128] + r * right[i + 128]);
    }
    const q = ctx(silu4(read(state)));
    const row = tape[t % tape.length];
    row.a = a;
    row.b = b;
    output.fill(-60);
    for (let s = 0; s < SLOTS; s++) {
      if (!grid[s * SIZE2]) continue;
      const w = (s < 4 ? a : b) + s % 4 - 1;
      for (let i = 0; i < SIZE2; i++) local[i] = grid[s * SIZE2 + i] / 255;
      const current = row.keys[s];
      current.set(silu4(measure(local)));
      taps2.set(current);
      for (let j = 0; j < lags2.length; j++) {
        const old = tape[(t + tape.length - lags2[j]) % tape.length];
        const x = w - old.a + 1, y = w - old.b + 1;
        const k = x >= 0 && x < 4 ? x : y >= 0 && y < 4 ? y + 4 : -1;
        if (k < 0) taps2.fill(0, (j + 1) * 20, (j + 2) * 20);
        else taps2.set(old.keys[k], (j + 1) * 20);
      }
      const word = silu4(fuse(taps2));
      const raw = score(word);
      for (let j = 0; j < heads; j++) {
        let dot = 0;
        for (let k = 0; k < 24; k++) dot += word[k] * q[j * 24 + k];
        output[j * 11 + s] = dot * 0.22 + raw[j] + q[heads * 24 + 4 * j];
      }
    }
    for (let j = 0; j < heads; j++) {
      for (let u = 0; u < 3; u++) output[j * 11 + 8 + u] = q[heads * 24 + 1 + 4 * j + u];
      softmax(output.subarray(11 * j, 11 * j + 11));
    }
    t++;
    return output;
  };
}

// src/alignment/regret.js
function regret(n, anchor, options = {}) {
  const {
    decay = 0.86,
    advance = 0.79,
    exit = 1.22,
    enter = 0.47,
    distant = 1.92,
    mixed = 1.52,
    undo = 1.42,
    step = 0.023,
    lead = 0.33,
    wait = 0.42,
    abstain = 0.038,
    protect = 0.4,
    discount = 0.54,
    coast: coast2 = 335,
    blank = 40,
    release = 0.41,
    long = 0.28,
    still = 0.45,
    lost = 0.34
  } = options;
  const weights = [0.105, 0.81, 0.085, 0];
  let ids = new Int32Array(8), old = new Int32Array(8);
  let price = new Float64Array(8), prev = new Float64Array(8);
  const match = new Float64Array(8);
  const { retrace, uphill, arrival: arrival2, echo } = options.dwell;
  old.fill(-1);
  let held = anchor, prior = -1, shown = false, changed = -Infinity;
  let silence = 0, off = 0, alarm = 0, contact = -Infinity;
  return (t, a, b, p, quiet) => {
    if (p.length !== 88) throw Error("Regret requires eight forecasts");
    let before = 0, resume = 0, started = 0;
    for (let j = 0; j < 8; j++) {
      const k = (j < 4 ? a : b) + j % 4 - 1;
      ids[j] = k < 0 || k >= n || j >= 4 && k >= a - 1 && k <= a + 2 ? -1 : k;
      match[j] = weights[0] * p[j] + weights[1] * p[j + 11] + weights[2] * p[j + 22] + weights[3] * p[j + 77];
      if (ids[j] === held || ids[j] === held - 1) before += p[44 + j];
      if (ids[j] === held) {
        resume += p[44 + j];
        started += p[33 + j];
      }
    }
    const away = 0.24 * p[9] + 0.56 * p[20] + 0.2 * p[31];
    const outside = 0.44 * p[8] + 0.56 * p[19];
    const gap = 0.42 * p[10] + 0.58 * p[21];
    const inactive = t - contact;
    off += 0.13 * (away - off);
    silence += 0.1 * (gap - silence);
    const reject = abstain + exit * (0.28 * off + 0.72 * away) + lost * outside + 0.045 * gap;
    const value = (k) => {
      let v = 0;
      for (let j = 0; j < 8; j++)
        if (ids[j] >= 0) {
          const d = Math.abs(ids[j] - k);
          v += (d === 0 ? 1 : d === 1 ? 0.08 : d >= 4 ? -protect : 0) * match[j];
        }
      return v;
    };
    let best = -Infinity, pick = -1, top = -Infinity;
    const keep = value(held);
    for (let j = 0; j < 8; j++) {
      const word = ids[j];
      price[j] = 0;
      if (word < 0) continue;
      const delta = word - held, next = delta === 1;
      const v = delta ? value(word) : keep;
      top = Math.max(top, v);
      let past = 0, soon = 0, credit = 0;
      for (let i = 0; i < 8; i++)
        if (ids[i] >= 0) {
          const d = ids[i] - word;
          if (d === 0 || d === -1) past += p[55 + i];
          if (d === 0 || d === 1) soon += 0.6 * p[22 + i] + 0.4 * p[77 + i];
        }
      const support = 0.4 * (past + 0.65 * p[65]) + 0.6 * (soon + 0.42 * p[32] + 0.28 * p[87]);
      const detour = Math.abs(delta) >= 3;
      const joint = Math.abs(a - b) <= 1 && Math.abs(word - a) <= 1 && Math.abs(word - b) <= 1;
      let doubt = 0;
      if (delta === -1 && shown && retrace) {
        const recent = Math.max(0, 1 - (t - changed) / 280);
        doubt = retrace * (0.56 * resume + 0.22 * started + 0.22 * recent);
      } else if (next && shown && uphill) {
        doubt = uphill * (0.6 * resume + 0.4 * started);
      }
      const regret2 = v - Math.max(reject, delta && shown ? keep : 0) - (next && shown ? lead * before : 0) - doubt;
      if (quiet >= 13 || away + outside > 0.68) continue;
      for (let i = 0; i < 8; i++) {
        if (old[i] === word) credit = Math.max(credit, prev[i]);
        if (old[i] === word - 1 && word > 0) credit = Math.max(credit, advance * prev[i]);
      }
      const fee = !delta ? 0 : next ? step : detour ? distant : delta < 0 ? undo : undo * 0.54;
      const surprise = joint ? 1 : mixed;
      const penalty = fee * (next ? 1 : surprise * (shown && inactive < 180 ? 1 : discount)) + (shown ? 0 : enter) + (word === prior ? Math.max(0, 1.2 - (t - changed) * 8e-3) : 0);
      const trust = 1 + long * (0.72 - support);
      const cost = penalty * trust + (!shown ? arrival2 * (away + outside + 0.35 * gap) : 0) + (delta === -1 && shown ? echo * Math.max(0, 1 - (t - changed) / 290) : 0);
      price[j] = Math.max(0, Math.min(cost + 0.08, regret2 + decay * credit));
      if (regret2 <= 0 || price[j] < cost || next && shown && before > wait) continue;
      const rank = v + still * (price[j] - cost) + 0.06 * support;
      if (rank > best) {
        best = rank;
        pick = word;
      }
    }
    alarm = Math.max(
      0,
      Math.min(3, 0.83 * alarm + away + 0.62 * outside - 0.32 * Math.max(0, top) - 0.07)
    );
    const live = pick >= 0 && alarm < 1.1;
    if (live) {
      if (held !== pick || !shown) {
        if (held !== pick) {
          prior = held;
          changed = t;
        }
        held = pick;
        price.fill(0);
      }
      shown = true;
      contact = t;
    } else if (quiet >= blank || alarm >= 1.48 || off > release || inactive > coast2 || inactive > 110 && keep < 0.015 && top > 0.38 && silence < 0.7) {
      shown = false;
    }
    const swap = old;
    old = ids;
    ids = swap;
    const tmp = prev;
    prev = price;
    price = tmp;
    const state = shown ? live ? "reading" : "held" : quiet >= 12 ? "silent" : away > 0.4 ? "off_text" : "uncertain";
    return { display: shown ? held : null, evidence: false, state };
  };
}

// src/alignment/opportunity.js
function opportunity(choose, {
  target = 0.83,
  cost = 15e-4,
  instant = 0.93,
  trend = 0.57,
  drift = 0.035,
  history: history2 = 0.28,
  solo = 0.086,
  freshness = 0.22,
  consecutive = 2,
  wait = 160,
  floor = 9e-3,
  stretch = 0.42,
  past = 0.08,
  end = 0.08,
  curve = 0.08,
  quick = 0.25,
  slope = 0.3,
  watch = 0.05
} = {}) {
  let last = -2, sent = false, began = 0, streak = 0, likely = 0, risk = 0, support = 0, steady = 0;
  let witness = -2, sequence = 0, previous = -Infinity;
  return (t, a, b, p, quiet) => {
    if (p.length !== 88) throw Error("Eight clocks required");
    const out = choose(t, a, b, p, quiet);
    out.evidence = false;
    const w = out.display;
    const outside = Math.max(p[9], p[20]);
    const missing = Math.max(p[8], p[19]);
    const off = outside + missing;
    risk += 0.13 * (off - risk);
    if (t - previous > 1050 || risk > 0.19 || quiet >= 15) {
      sequence = 0;
      witness = -2;
    }
    if (w !== null && w !== last) {
      if (w !== last + 1) {
        sequence = 0;
        witness = -2;
      }
      sent = false;
      last = w;
      began = t;
      steady = 0;
      support = 0;
      streak = 0;
    }
    let now = 0, soon = 0, next = 0, started = 0, before = 0, after = 0, near = 0;
    if (w !== null)
      for (let i = 0; i < 8; i++) {
        const d = w - ((i < 4 ? a : b) + i % 4 - 1);
        if (!d) {
          now += p[i];
          soon += p[i + 11];
          next += p[i + 22];
          started += p[i + 33];
          before += p[i + 55];
          after += p[i + 77];
        }
        if (!d || d === 1 || d === 2) near += p[i + 66];
      }
    const joint = w !== null && Math.abs(a - b) <= 1 && Math.abs(a - w) <= 1 && Math.abs(b - w) <= 1;
    const ready = w !== null && quiet < 10 && out.state === "reading" && off < 0.08 && Math.min(now, soon) > 0.28;
    likely += 0.115 * (+(ready && joint) - likely);
    streak = ready ? streak + 1 : 0;
    support = ready ? 0.73 * support + 0.27 * now : support * 0.6;
    steady = ready && joint ? steady + 1 : 0;
    if (steady >= 2) {
      if (w !== witness) sequence = witness === w - 1 && witness >= 0 ? sequence + 1 : 1;
      witness = w;
      previous = t;
    }
    if (sent || !ready || streak < consecutive || support < freshness || risk > drift || likely < history2 || outside > cost || missing > floor)
      return out;
    const quality = quick * now + (1 - quick - curve) * soon + curve * next;
    const entering = Math.max(0, next - now);
    const falling = Math.max(0, soon - next);
    const price = (joint ? 0 : solo) + (sequence < 2 ? 0.045 : 0) + watch * Math.max(0, 0.48 - near) + past * Math.max(0, 0.39 - before) + end * Math.max(0, 0.28 - after) + slope * Math.max(0, 0.74 - started);
    const option = trend * entering * Math.max(0, 1 - (t - began) / wait);
    const threshold = target + Math.min(option, instant - target);
    if (quality - price >= threshold && started >= 0.65 && Math.min(now, soon) >= stretch + falling * 0.17) {
      out.evidence = true;
      sent = true;
    }
    return out;
  };
}

// src/alignment/features.js
var bound2 = (x, max = 1) => Math.max(-max, Math.min(x, max));
var logit = (p) => bound2(Math.log((p + 1e-4) / (1.0001 - Math.min(1, p))) / 8);
function phoneLoop(prior) {
  const p = new Float64Array(79);
  for (let i = 1; i < 40; i++) p[2 * i - 1] = prior[i] / 0.85;
  let gap = 0;
  return ({ weight, blank, hold, norm: norm2 }) => {
    if (hold >= 0.996) return 0;
    const still = 0.83 * hold * blank, advance = 1 - hold;
    let total = gap * blank, flow = 0;
    for (let i = 1; i < 40; i++) {
      const k = 2 * i;
      const a = p[k - 1] * advance * weight[k - 1], b = p[k] * advance * weight[k];
      const left = p[k - 1] * still, right = p[k] * still;
      p[k - 1] = left + 0.69 * a;
      p[k] = right + 0.69 * b + 0.31 * a;
      total += a + b + left + right;
      flow += 0.31 * b;
    }
    const q = 0.02 + 0.38 * advance;
    const inject = (0.88 * flow + q * gap * blank) / 0.85;
    gap = (0.12 * flow + (1 - q) * gap * blank) / total;
    for (let i = 1; i < 40; i++) {
      p[2 * i - 1] = (p[2 * i - 1] + inject * prior[i]) / total;
      p[2 * i] /= total;
    }
    return Math.log(total / norm2);
  };
}
var History = class {
  last = -1;
  count = 0;
  chain = 0;
  quality = 0;
  speed = 1;
  depth = 0;
  lastAge = 0;
  same = 0;
  step(path, obs, base) {
    const w = path.peak;
    if (w !== this.last) {
      this.same = this.last === w - 1 ? this.same + 1 : 0;
      if (this.same && this.count > 4) {
        const rate = this.count / path.graph.duration[this.last];
        this.speed += 0.1 * (bound2(rate, 2) - this.speed);
      }
      this.chain = this.same ? this.chain + this.count : 0;
      this.lastAge = this.count;
      this.last = w;
      this.count = 0;
    }
    if (obs.hold < 0.996) {
      this.count++;
      this.quality += 0.035 * (bound2(path.gain - base, 2) - this.quality);
      this.depth = path.lock > 0.8 ? Math.min(60, this.depth + 1) : Math.max(0, this.depth - 2);
    }
  }
};
function describe3(out, ch, h, obs, base) {
  const i = ch.peak;
  const { graph: g, progress: p, age, run, origin, exit, gap, mass } = ch;
  const d = g.duration[i], u = bound2(age / d / 2);
  const end = (1 - p) * d;
  out.push(
    ch.lock,
    logit(ch.lock),
    ch.occupied ?? 0,
    ch.progress,
    bound2(age / 24),
    bound2(run / 80),
    bound2((i - origin) / 5),
    bound2(ch.gain / 3),
    bound2(ch.log),
    bound2(ch.quality),
    ch.boundary,
    bound2(d / 50),
    u,
    bound2(end / 12),
    bound2((d - age) / 16),
    bound2((g.duration[i + 1] ?? 0) / 50),
    bound2((g.duration[i - 1] ?? 0) / 50),
    bound2(ch.gain - base),
    h.quality,
    h.speed / 2,
    bound2(h.chain / 70),
    bound2(h.same / 5),
    bound2(h.lastAge / 32),
    h.depth / 60
  );
  for (let j = i - 1; j <= i + 1; j++) {
    const first = g.first[j], last = g.last[j];
    out.push(
      mass[j] ?? 0,
      gap[j] ?? 0,
      bound2(4 * (exit[j] ?? 0)),
      obs.now[first] ?? 0,
      obs.forecast[first] ?? 0,
      obs.now[last] ?? 0,
      obs.phone[first] ?? 0,
      obs.phone[last] ?? 0
    );
  }
  let now = 0, ahead = 0, lead = 0, weight = 0;
  for (let j = g.paths[i]; j < g.paths[i + 1]; j++) {
    for (let k = g.offset[j]; k < g.end[j]; k++) {
      const p2 = ch.flow[k], a = g.state[k] + 1 >> 1;
      const next = k + 2 < g.end[j] ? g.state[k + 2] + 1 >> 1 : g.first[i + 1] ?? 0;
      now += p2 * obs.now[a];
      ahead += p2 * obs.now[next];
      lead += p2 * obs.forecast[next];
      weight += p2;
    }
  }
  out.push(now / (weight + 0.01), ahead / (weight + 0.01), lead / (weight + 0.01));
}
function attributes(prior, options = {}) {
  const nullModel = phoneLoop(prior);
  const slowHist = new History(), fastHist = new History();
  const whole = options.scout ? new History() : null;
  const short = [], long = [];
  let power = -8, delta = 0, velocity = 0, voicing = 0, energy = 0, last = -8, peak = -8;
  let age = 0;
  return ({ slow, fast, obs, graph, ratio, diff, anchor, mixAge, scout }) => {
    const base = nullModel(obs);
    slowHist.step(slow, obs, base);
    fastHist.step(fast, obs, base);
    const a = slow.peak, b = fast.peak;
    const log = Math.log(obs.rms + 1e-5);
    power += 0.05 * (log - power);
    peak = Math.max(peak - 9e-3, log);
    delta += 0.075 * (Math.abs(log - power) - delta);
    velocity += 0.1 * (Math.abs(log - last) - velocity);
    voicing += 0.08 * (Number(obs.voiced) - voicing);
    energy += 0.02 * (obs.entropy - energy);
    age++;
    const trace = [
      obs.peak,
      obs.entropy / 4,
      obs.sil,
      obs.now[0],
      obs.progress[0],
      bound2(base),
      bound2(slow.gain - base),
      bound2(fast.gain - base),
      slow.lock,
      fast.lock,
      Number(a === b),
      Number(Math.abs(a - b) < 2),
      slow.occupied ?? 0,
      fast.occupied ?? 0,
      bound2(log - power),
      bound2(log - last),
      bound2((log - peak) / 4),
      slow.boundary
    ];
    last = log;
    const x = [];
    for (let k = 0; k < trace.length; k++) {
      const v = trace[k];
      short[k] = (short[k] ?? 0) * 0.83 + 0.17 * v;
      long[k] = (long[k] ?? 0) * 0.974 + 0.026 * v;
      x.push(v, short[k], long[k]);
    }
    x.push(
      ...obs.progress,
      obs.forecast[0],
      bound2((log + 4) / 5),
      bound2((power + 4) / 5),
      bound2(delta / 2),
      bound2(velocity),
      voicing,
      energy / 4,
      bound2(obs.quiet / 15),
      bound2(obs.active / 50),
      bound2(age / 120),
      bound2((a - anchor) / 5),
      Number(a === anchor),
      Number(b === anchor),
      Number(a === graph.n - 1),
      Number(b === graph.n - 1),
      bound2(mixAge / 40),
      bound2(ratio / 8),
      bound2(diff / 32),
      bound2((a - b) / 4),
      slow.mass[b],
      fast.mass[a],
      bound2((graph.n - a) / 5)
    );
    describe3(x, slow, slowHist, obs, base);
    describe3(x, fast, fastHist, obs, base);
    if (whole) {
      whole.step(scout, obs, base);
      describe3(x, scout, whole, obs, base);
      const c = scout.peak;
      x.push(
        scout.mass[a],
        scout.mass[b],
        slow.mass[c],
        fast.mass[c],
        bound2((a - c) / 4),
        bound2((b - c) / 4),
        bound2(slow.gain - scout.gain),
        bound2(fast.gain - scout.gain)
      );
    }
    return x;
  };
}

// src/alignment/reconcile.js
function occurrenceIndex(word, a, b) {
  const first = word - a + 1, second = word - b + 1;
  return first >= 0 && first < 4 ? first : second >= 0 && second < 4 ? 4 + second : -1;
}
function reconcile({ weight, protect = 0.64, window }) {
  const out = new Float32Array(88);
  const map = new Int32Array(8), cell = new Float64Array(11);
  const pool = (x, y, w) => (1 - w) * x + w * y;
  return (a, b, p, c, d, q) => {
    if (p.length !== 88 || q.length !== 88) throw Error("Complete occurrence clocks required");
    for (let i = 0; i < 8; i++) {
      const word = (i < 4 ? a : b) + i % 4 - 1;
      map[i] = occurrenceIndex(word, a, b) === i ? occurrenceIndex(word, c, d) : -1;
    }
    const trouble = Math.min(1, Math.abs(q[19] + q[20] - p[19] - p[20]));
    const rate = weight * (1 - protect * trouble);
    for (let offset = 0; offset < 88; offset += 11) {
      let first = 0, second = 0;
      for (let i = 0; i < 8; i++)
        if (map[i] >= 0) {
          first += p[offset + i];
          second += q[offset + map[i]];
        }
      const overlap = Math.min(first, second);
      const w = window ? rate * Math.max(0, Math.min(1, 2 * overlap - 0.35)) : rate;
      let norm2 = 0;
      for (let i = 0; i < 8; i++)
        if (map[i] >= 0) {
          const x2 = p[offset + i], y2 = q[offset + map[i]];
          cell[i] = pool(x2, y2, w);
          norm2 += cell[i];
        }
      const x = Math.max(0, 1 - first - p[offset + 9] - p[offset + 10]);
      const y = Math.max(0, 1 - second - q[offset + 9] - q[offset + 10]);
      cell[8] = pool(x, y, w);
      cell[9] = pool(p[offset + 9], q[offset + 9], w);
      cell[10] = pool(p[offset + 10], q[offset + 10], w);
      norm2 += cell[8] + cell[9] + cell[10];
      if (!(norm2 > 1e-12)) {
        for (let i = 0; i < 11; i++) out[offset + i] = p[offset + i];
        continue;
      }
      const factor = 1 / norm2;
      let unshared = 0;
      for (let i = 0; i < 8; i++) if (map[i] < 0) unshared += p[offset + i];
      const scale = cell[8] * factor / Math.max(1e-20, unshared + p[offset + 8]);
      for (let i = 0; i < 8; i++)
        out[offset + i] = map[i] >= 0 ? cell[i] * factor : p[offset + i] * scale;
      out[offset + 8] = Math.max(0, cell[8] * factor - unshared * scale);
      for (let i = 9; i <= 10; i++) out[offset + i] = cell[i] * factor;
    }
    return out;
  };
}

// src/alignment/select.js
function selector(part, prior, config) {
  const observe2 = attributes(prior, config);
  const { meta, bytes } = part;
  if (meta.slotWidth !== slotSize(config)) throw Error("Wrong selector width");
  const predict = choice(bytes, meta);
  const features2 = new Float32Array(meta.dim);
  const grid = new Uint8Array(8 * meta.slotWidth);
  return {
    grid,
    read(h, a, b) {
      features2.set(observe2(h));
      describe2(h, h.obs.late, grid);
      return predict(features2, grid, a, b);
    }
  };
}
function decision(spec, primary, secondary, controller, context) {
  const { config, prior, policy } = spec;
  const { words, anchor, forms } = context;
  const left = selector(primary, prior, config);
  const right = selector(secondary, prior, { ...config, scout: null });
  const fuse = reconcile(spec.fusion);
  const original = opportunity(regret(words.length, anchor, policy), policy.stop);
  const guard = aliases(forms, config.aliases);
  const update = controller(context, primary.meta.simd);
  let diff = 0, a, b, p;
  function step(h, t) {
    a = h.slow.peak;
    b = secondCenter(h);
    const { scout: slow, fast, obs } = h;
    diff = disagreement(diff, slow, fast, obs.hold);
    const other = { ...h, scout: null, slow, diff, ratio: (fast.quality - slow.quality) * 5 };
    const u = left.read(h, a, b), v = right.read(other, slow.peak, fast.peak);
    p = fuse(a, b, u, slow.peak, fast.peak, v);
    const raw = original(t, a, b, p, obs.quiet);
    const originalDecision = guard(raw, t);
    if (h.feedback) {
      h.feedback(originalDecision);
      h.feedback = null;
    }
    return update({ h, t, a, b, p, u, v, grid: left.grid, raw, originalDecision });
  }
  return step;
}

// src/alignment/decoder.js
function createDecoder({ kernel: kernel2, weights, alignment, pointer, choice: choice2, advisor }) {
  const { prior, config } = alignment;
  return (source, { words, forms }, start, controller) => {
    const ear = acoustic(kernel2, weights);
    const prepared = {};
    let time, pitch, align3, choose, disambiguate;
    let supportedAt, supportedWord;
    function seek(anchor) {
      ear.reset();
      time = 0;
      supportedAt = -Infinity;
      supportedWord = null;
      pitch = prosody();
      const restrict = regions(forms, alignment.regions);
      align3 = dual(pointer, forms, anchor, prior, config, restrict, prepared);
      choose = decision(alignment, choice2, advisor, controller, { source, words, forms, anchor });
      disambiguate = aliases(forms, config.aliases, prepared);
    }
    seek(start);
    function stepPcm(pcm) {
      let result;
      for (let offset = 0; offset < pcm.length; offset += 160) {
        const samples = pcm.subarray(offset, offset + 160);
        const frame = ear.step(samples);
        const hypotheses = align3(frame);
        hypotheses.spectral = frame.spectral;
        hypotheses.pitch = pitch(samples);
        time += 10;
        result = disambiguate(choose(hypotheses, time), time);
        if (result.evidence) {
          supportedAt = time;
          supportedWord = result.display;
        } else if (result.state !== "reading" || result.display !== supportedWord) {
          supportedAt = -Infinity;
        }
      }
      if (result.state === "held" && result.evidence === false && result.alternatives?.length)
        return { ...result, state: "ambiguous" };
      if (time - supportedAt < 40) result.supportAge = time - supportedAt;
      return result;
    }
    return { words, seek, stepPcm };
  };
}

// src/navigation/context.js
var WIDTH2 = 72;
var clamp = (x, a = -1, b = 1) => Math.min(b, Math.max(a, x));
var strength = (p) => clamp(0.145 * Math.log(Math.max(1e-8, p)));
var conf = (p) => clamp(0.145 * Math.log((p + 1e-4) / Math.max(1e-4, 1.0001 - p)));
function features({ anchor, words }) {
  const n = words.length;
  let previous = anchor, last = anchor, since = 0, stable = 0, age = 0;
  const x = new Float32Array(WIDTH2);
  return (h, t, y) => {
    const { obs, slow, fast, scout } = h;
    const held = y.display ?? last;
    if (y.display !== null) last = y.display;
    const d = held - previous;
    previous = held;
    age = y.display === null ? age + 1 : 0;
    stable = d ? 0 : stable + 1;
    since = y.state === "reading" ? 0 : since + 1;
    let at = 0;
    x[at++] = Number(y.display !== null);
    x[at++] = Number(y.state === "reading");
    x[at++] = Number(y.evidence);
    x[at++] = clamp(d);
    x[at++] = clamp(Math.abs(d) / 4);
    x[at++] = clamp(since / 28);
    x[at++] = clamp(stable / 48);
    x[at++] = clamp(age / 30);
    x[at++] = obs.sil;
    x[at++] = obs.hold;
    x[at++] = obs.entropy / 4;
    x[at++] = obs.peak;
    x[at++] = clamp(obs.quiet / 20);
    x[at++] = clamp(Math.log(obs.rms + 1e-5) / 8);
    x[at++] = obs.now[0];
    x[at++] = obs.progress[0];
    for (const path of [slow, fast, scout]) {
      const sum = (path.mass[held - 1] ?? 0) + path.mass[held] + (path.mass[held + 1] ?? 0);
      const offset = path.peak - held;
      x[at++] = clamp(offset / 4);
      x[at++] = Number(Math.abs(offset) > 2);
      x[at++] = conf(path.lock);
      x[at++] = conf(path.mass[held]);
      x[at++] = conf(sum);
      x[at++] = clamp(path.gain / 3);
      x[at++] = clamp(path.log);
      x[at++] = clamp(path.quality);
      x[at++] = path.progress;
      x[at++] = clamp(path.age / 25);
    }
    const s = scout.probe;
    x[at++] = clamp((s?.similarity ?? 0) / 6);
    x[at++] = clamp((s?.response ?? 0) / 5);
    x[at++] = clamp((s?.strength ?? 0) / 8);
    x[at++] = strength(s?.arrival ?? 0);
    x[at++] = clamp((s?.surprise ?? 0) / 20);
    x[at++] = clamp(h.diff / 16);
    for (const w of [held - 1, held, held + 1]) {
      if (w < 0 || w >= n) {
        x.fill(-1, at, at + 6);
        at += 6;
        continue;
      }
      const q = h.edge(w);
      x[at++] = conf(q[12 + 5]);
      x[at++] = conf(q[12 + 2]);
      x[at++] = conf(q[2]);
      x[at++] = conf(q[24 + 2]);
      x[at++] = conf(q[12] + q[13]);
      x[at++] = conf(q[15] + q[16]);
    }
    x[at++] = clamp(t / 1800);
    x[at++] = clamp((n - 1 - held) / 4);
    if (at !== WIDTH2) throw Error("Unexpected feature size");
    return x;
  };
}

// src/navigation/observe.js
var WIDTH3 = 192;
var states = ["reading", "held", "silent", "off_text", "uncertain"];
function observe(context) {
  const probe = features(context);
  const x = new Float32Array(WIDTH3);
  return ({ h, t, a, b, p, u, v, raw }) => {
    x[0] = a;
    x[1] = b;
    x[2] = h.obs.quiet;
    x[3] = raw.display ?? -1;
    x[4] = states.indexOf(raw.state);
    x[5] = Number(raw.evidence);
    x[6] = h.fast.peak;
    x[7] = h.scout.peak;
    x.set(p, 8);
    x.set(probe(h, t, raw), 96);
    for (let i = 0; i < 8; i++) {
      const k = (i < 4 ? a : b) + i % 4 - 1;
      const d = k - h.scout.peak + 1, f = k - h.fast.peak + 1;
      const j = d >= 0 && d < 4 ? d : f >= 0 && f < 4 ? f + 4 : -1;
      x[168 + i] = u[11 + i];
      x[176 + i] = j < 0 ? 0 : v[11 + j];
      x[184 + i] = j < 0 ? 0 : v[j];
    }
    return x;
  };
}

// src/navigation/signal.js
function locate(x, w) {
  const i = w - x[0] + 1, j = w - x[1] + 1;
  return i >= 0 && i < 4 ? i : j >= 0 && j < 4 ? 4 + j : -1;
}

// src/navigation/coordinates.js
var LOCAL = 160;
var GLOBAL = 144;
var SLOTS2 = 4;
var STRIDE = GLOBAL + LOCAL * SLOTS2;
var byte3 = (x) => Math.max(0, Math.min(255, Math.round(255 * x)));
var signed2 = (x) => byte3(0.5 + 0.5 * x);
var taps = [2, 6, 13, 27];
var bit = (x, i) => i < 0 ? 0 : x[8 + i];
function coordinates(anchor) {
  let held = anchor, age = 0, quiet = 0, last = -1, tempo = 24, variation = 8, change = 0, t = 0;
  let prior = -1, span = 0, level = -0.55, base = -0.78, pause = 0, recent = 0;
  const history2 = Array.from({ length: 28 }, () => new Float32Array(192));
  const bands2 = new Float32Array(16), short = new Float32Array(16), mean = new Float32Array(16);
  const ids = new Int32Array(SLOTS2), data = new Uint8Array(STRIDE);
  const output = { ids, data };
  return (x, grid, spectrum, n) => {
    const displayed = x[3];
    let lead = -1, score = -1;
    for (let j = 0; j < 8; j++) {
      const w = (j < 4 ? x[0] : x[1]) + j % 4 - 1;
      if (w < 0 || w >= n || locate(x, w) !== j) continue;
      const p = x[8 + j] + 2 * x[19 + j] + x[30 + j];
      if (p > score) {
        score = p;
        lead = w;
      }
    }
    const center = displayed >= 0 ? displayed : lead >= 0 ? lead : held;
    ids[0] = center;
    ids[1] = center + 1 < n ? center + 1 : -1;
    ids[2] = center > 0 ? center - 1 : -1;
    ids[3] = -1;
    let best = -1;
    for (let j = 0; j < 8; j++) {
      const w = (j < 4 ? x[0] : x[1]) + j % 4 - 1;
      if (w < 0 || w >= n || Math.abs(w - center) < 2 || locate(x, w) !== j) continue;
      const p = x[8 + j] + 2 * x[19 + j] + x[30 + j];
      if (p > best) {
        best = p;
        ids[3] = w;
      }
    }
    age++;
    change *= 0.94;
    if (displayed >= 0 && displayed !== held) {
      const d = displayed - held;
      if (d === 1 && quiet < 7 && age > 5 && age < 85) {
        const err = age - tempo;
        tempo += 0.15 * err;
        variation += 0.15 * (Math.abs(err) - variation);
      } else if (d !== 1) change = 1;
      prior = held;
      held = displayed;
      span = age;
      age = 0;
    }
    quiet = displayed < 0 ? quiet + 1 : 0;
    const power = x[109];
    base += (power - base) * (power > base ? 6e-3 : 0.16);
    level += (power - level) * (power < level ? 0.012 : 0.17);
    pause += 0.14 * (x[104] - pause);
    recent += 0.18 * (power - recent);
    let k = 0;
    for (let j = 96; j < 168; j++) data[k++] = signed2(x[j]);
    for (const v of [
      age / 42,
      span / 48,
      tempo / 52,
      variation / 24,
      change,
      quiet / 35,
      pause,
      last === displayed ? 1 : 0
    ])
      data[k++] = byte3(v);
    for (const v of [power - level, power - base, power - recent, level - base])
      data[k++] = signed2(v * 4);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 3; i++) data[k++] = byte3(Math.sqrt(x[16 + 11 * j + i]));
    data[k++] = byte3(x[51]);
    data[k++] = byte3(x[52]);
    data[k++] = byte3(x[53]);
    for (let j = 0; j < 16; j++) {
      const v = (spectrum[3 * j] + spectrum[3 * j + 1] + spectrum[3 * j + 2]) / 3;
      data[k++] = signed2((v - bands2[j]) / 44);
      data[k++] = signed2((v - short[j]) / 56);
      data[k++] = signed2((v - mean[j]) / 72);
      bands2[j] = v;
      short[j] += 0.28 * (v - short[j]);
      mean[j] += 0.03 * (v - mean[j]);
    }
    if (k !== GLOBAL) throw Error("Global input width " + k);
    for (let s = 0; s < SLOTS2; s++) {
      const w = ids[s], slot2 = locate(x, w), start = k;
      if (w < 0) {
        data.fill(0, k, k + LOCAL);
        k += LOCAL;
        continue;
      }
      if (slot2 >= 0) data.set(grid.subarray(slot2 * 110, slot2 * 110 + 110), k);
      else data.fill(0, k, k + 110);
      k += 110;
      for (let i = 0; i < 8; i++) data[k++] = byte3(Math.sqrt(slot2 < 0 ? 0 : x[8 + 11 * i + slot2]));
      for (let i = 0; i < 3; i++) data[k++] = byte3(Math.sqrt(slot2 < 0 ? 0 : x[168 + 8 * i + slot2]));
      for (const lag of taps) {
        const r = history2[(t + 28 - lag) % 28];
        const u = locate(r, w);
        data[k++] = byte3(Math.sqrt(bit(r, u)));
        data[k++] = byte3(Math.sqrt(u < 0 ? 0 : r[19 + u]));
        data[k++] = byte3(Math.sqrt(u < 0 ? 0 : r[30 + u]));
        data[k++] = byte3(Math.sqrt(u < 0 ? 0 : r[41 + u]));
        data[k++] = byte3(Math.sqrt(u < 0 ? 0 : r[85 + u]));
        data[k++] = signed2((w - r[3]) / 3);
        data[k++] = byte3(r[18]);
      }
      for (const other of [held, prior, lead, x[0], x[1], x[6], x[7]])
        data[k++] = signed2((w - other) / 4);
      data[k++] = byte3(Number(w === displayed));
      data[k++] = byte3(Number(w === held));
      data[k++] = byte3(Number(w === prior));
      data[k++] = byte3(Number(w === lead));
      if (k - start !== LOCAL) throw Error("Local input width " + (k - start));
    }
    history2[t % 28].set(x);
    t++;
    last = displayed;
    return output;
  };
}

// src/navigation/meter.js
var byte4 = (v) => Math.round(255 * Math.max(0, Math.min(1, v)));
var signed3 = (v) => byte4(0.5 + 0.5 * v);
var vowel2 = phones.map((p) => "AEIOU".includes(p[0]));
var stop = phones.map((p) => ["P", "T", "K", "D", "G", "B", "CH", "JH"].includes(p));
var EXTRA = 48;
function meter(context, table, { clock = true, lexical = true } = {}) {
  const { words, forms, anchor } = context;
  const n = words.length;
  const time = new Float32Array(n);
  const traits = new Uint8Array(n * 8);
  for (let j = 0; j < n; j++) {
    const p = forms[j][0];
    const key = spellingKey(words[j]);
    const info = Object.hasOwn(table.terms, key) ? table.terms[key] : [87 + 53 * p.length, 114, 1e3 * table.rate, 1e3 * table.rate, 0];
    const [ms, sd, left, right, count] = info;
    time[j] = ms / 10;
    const q = j * 8;
    traits[q] = byte4(ms / 700);
    traits[q + 1] = byte4(sd / 240);
    traits[q + 2] = byte4(Math.sqrt(left / 600));
    traits[q + 3] = byte4(Math.sqrt(right / 600));
    traits[q + 4] = byte4(Math.log(count + 1) / 10);
    traits[q + 5] = byte4(p.length / 10);
    traits[q + 6] = vowel2[p[0]] ? 255 : stop[p[0]] ? 0 : 128;
    traits[q + 7] = vowel2[p.at(-1)] ? 255 : stop[p.at(-1)] ? 0 : 128;
  }
  const codes = new Uint8Array(n * 32);
  for (let j = 0; j < n; j++) {
    const lo = Math.max(0, j - 2), hi = Math.min(n, j + 2);
    codes.set(traits.subarray(lo * 8, hi * 8), j * 32 + 8 * (lo - j + 2));
  }
  let held = anchor, pace = 1, rhythm = 1, mad = 0.35, age = 0, span = 0, factor = 1;
  let quiet = 0, followingPause = 0, blank = 0, missed = 0, good = 0;
  const out = new Uint8Array(4 * EXTRA);
  return (x, ids) => {
    const marked = x[3];
    age++;
    followingPause *= 0.9;
    if (marked >= 0 && held !== marked) {
      const elapsed = age - blank;
      const ratio = elapsed / time[held];
      const regular = marked === held + 1 && quiet < 8 && elapsed > 4 && elapsed < 90;
      if (regular) {
        const drift = Math.min(0.6, Math.max(-0.6, ratio - pace));
        pace += drift * (good < 6 ? 0.18 : 0.056);
        mad += 0.1 * (Math.abs(drift) - mad);
        rhythm += 0.23 * Math.min(0.9, Math.max(-0.9, ratio - rhythm));
        good++;
      } else {
        rhythm = pace;
        followingPause = 1;
      }
      span = elapsed;
      factor = ratio;
      held = marked;
      age = missed = quiet = 0;
    }
    if (marked < 0) {
      blank++;
      missed++;
    } else blank = 0;
    if (x[104] > 0.62) quiet++;
    for (let k = 0; k < 4; k++) {
      const w = ids[k];
      let j = EXTRA * k;
      if (w < 0) {
        out.fill(0, j, j + EXTRA);
        continue;
      }
      if (lexical) out.set(codes.subarray(32 * w, 32 * w + 32), j);
      else out.fill(128, j, j + 32);
      j += 32;
      if (!clock) {
        out.fill(128, j, j + 16);
        continue;
      }
      const period = pace * time[held];
      const d = w - held;
      const onset = d === 0 ? 0 : d === -1 ? -span : d === 1 ? period : d > 0 ? 2 * period : -2 * span;
      out[j++] = byte4(pace / 2);
      out[j++] = byte4(rhythm / 2);
      out[j++] = byte4(mad);
      out[j++] = byte4(factor / 2);
      out[j++] = byte4(followingPause);
      out[j++] = byte4(quiet / 24);
      out[j++] = byte4(missed / 34);
      out[j++] = byte4(good / 24);
      out[j++] = byte4(age / (period * 2));
      out[j++] = byte4((age - quiet) / (period * 2));
      out[j++] = signed3((age - period) / 22);
      out[j++] = signed3((age - onset) / 14);
      out[j++] = signed3((age - onset) / 40);
      out[j++] = signed3((age - onset - time[w] * pace) / 22);
      out[j++] = signed3((age - onset - time[w] * rhythm) / 22);
      out[j++] = signed3((age - quiet - onset) / 22);
    }
    return out;
  };
}

// src/navigation/phrasing.js
var byte5 = (x) => Math.round(255 * Math.max(0, Math.min(1, x)));
function phrasing(module, weights, spec, stats, packed = /* @__PURE__ */ new Map()) {
  const ids = new Map(
    Object.keys(stats.terms).sort().map((w, j) => [w, j + 1])
  );
  if (ids.size + 1 !== spec.vocab) throw Error("Unexpected vocabulary");
  const net = kernel(module, weights, spec.tensors, packed);
  const embed = weights.subarray(spec.tensors["lookup.weight"][0]);
  const layer = net.matrix("layer"), head = net.matrix("head");
  const unknown = embed.subarray(0, 12);
  return (words) => {
    const tokens = words.map((w) => {
      const j = ids.get(w) ?? 0;
      return embed.subarray(j * 12, j * 12 + 12);
    });
    const features2 = new Uint8Array(4 * words.length + 12);
    const x = new Float32Array(144);
    for (let i = 0; i < tokens.length; i++) {
      for (let j = 0; j < 12; j++) x.set(tokens[i + j - 6] ?? unknown, j * 12);
      const h = layer(x);
      for (let k = 0; k < h.length; k++) h[k] /= 1 + Math.exp(-h[k]);
      const y = head(h);
      const p = 4 * (i + 1);
      for (let j = 0; j < 3; j++) features2[p + j] = byte5(Math.sqrt(1 / (1 + Math.exp(-y[j]))));
      features2[p + 3] = byte5(0.5 + 0.6 * y[3]);
    }
    const out = new Uint8Array(64);
    return (selected) => {
      for (let i = 0; i < 4; i++) {
        const w = selected[i];
        if (w < 0) out.fill(0, 16 * i, 16 * i + 16);
        else out.set(features2.subarray(4 * w, 4 * w + 16), 16 * i);
      }
      return out;
    };
  };
}

// src/navigation/locus.js
var silu5 = (x) => x / (1 + Math.exp(-x));
function activate(a) {
  for (let i = 0; i < a.length; i++) a[i] = silu5(a[i]);
  return a;
}
var outputs = 3 * 7 + 2 * 5 * SLOTS2;
function locus(module, weights, spec, packed = /* @__PURE__ */ new Map()) {
  const net = kernel(module, weights, spec.tensors, packed);
  const frame = net.matrix("frame"), local = net.matrix("local"), word = net.matrix("word");
  const joint = net.matrix("joint"), frame2 = net.matrix("frame2");
  const score = net.matrix("score"), rest = net.matrix("rest");
  const offset = 144;
  const base = new Float32Array(offset + 64);
  const z = Array.from({ length: SLOTS2 }, () => new Float32Array(64));
  const input = new Float32Array(STRIDE), mix = new Float32Array(64);
  const out = new Float32Array(outputs);
  const interaction = net.matrix("interact");
  const cross = new Float32Array(128);
  const heads = [out.subarray(0, 7), out.subarray(7, 14), out.subarray(14, 21)];
  const extended = new Float32Array(LOCAL + 48 + (spec.phrasing ? 16 : 0) + (spec.marks ?? 0));
  const ears = new Float32Array(GLOBAL + 64);
  return ({ data, ids, extra, pitch, phrasing: phrasing2, marks }) => {
    for (let i = 0; i < input.length; i++) input[i] = data[i] / 127.5 - 1;
    ears.set(input.subarray(0, GLOBAL));
    for (let i = 0; i < 64; i++) ears[GLOBAL + i] = pitch[i] / 127.5 - 1;
    base.set(activate(frame(ears)));
    base.fill(-Infinity, offset);
    for (let j = 0; j < SLOTS2; j++) {
      extended.set(input.subarray(GLOBAL + j * LOCAL, GLOBAL + (j + 1) * LOCAL));
      for (let i = 0; i < 48; i++) extended[LOCAL + i] = extra[48 * j + i] / 127.5 - 1;
      if (spec.phrasing)
        for (let i = 0; i < 16; i++) extended[LOCAL + 48 + i] = phrasing2[16 * j + i] / 127.5 - 1;
      if (spec.marks) {
        const w = ids[j];
        for (let i = 0; i < 8; i++) {
          const v = w < 0 ? 0 : marks?.[w - 4 + i] ?? 0;
          extended[LOCAL + 64 + i] = Math.max(0, v - 1) * (2 / 3) - 1;
        }
      }
      const a = activate(word(activate(local(extended))));
      z[j].set(a);
      for (let i = 0; i < 64; i++) base[offset + i] = Math.max(base[offset + i], a[i]);
    }
    base.set(z[0], 80);
    const vector = activate(joint(base));
    const h = frame2(vector);
    const residue = rest(h);
    for (let j = 0; j < SLOTS2; j++) {
      for (let i = 0; i < 64; i++) {
        cross[i] = h[i] + 2 * z[j][i];
        cross[i + 64] = 0.25 * h[i] * z[j][i];
      }
      const residual = activate(interaction(cross));
      for (let i = 0; i < 64; i++) mix[i] = silu5(cross[i] + 0.6 * residual[i]);
      const raw = score(mix);
      for (let k = 0; k < 3; k++) heads[k][j] = ids[j] < 0 ? -60 : raw[k];
      for (let k = 0; k < 5; k++) out[21 + j * 5 + k] = 1 / (1 + Math.exp(-raw[k + 3]));
      for (let k = 0; k < 5; k++) out[41 + j * 5 + k] = 1 / (1 + Math.exp(-raw[k + 8]));
      if (spec.cuts) {
        const bins = raw.subarray(13);
        softmax(bins);
        let risk = 0;
        for (let k = bins.length - 1; k >= 6; k--) {
          risk += bins[k];
          const q = k === 12 ? 41 + j * 5 : k === 10 ? 21 + j * 5 : k === 6 ? 22 + j * 5 : -1;
          if (q >= 0) out[q] = 0.5 * (out[q] + risk);
        }
      }
    }
    for (let i = 0; i < 3; i++) {
      heads[i].set(residue.subarray(i * 3, i * 3 + 3), 4);
      softmax(heads[i]);
    }
    return out;
  };
}

// src/navigation/punctuation.js
function punctuation({ source, words }) {
  const marks = new Uint8Array(words.length);
  for (let i = 1; i < words.length; i++) {
    const gap = source.slice(words[i - 1].end, words[i].start);
    if (/[.!?]/.test(gap) || /\n\s*\n/.test(gap)) marks[i - 1] = 4;
    else if (/[:;—]|--/.test(gap)) marks[i - 1] = 3;
    else if (gap.includes(",")) marks[i - 1] = 2;
  }
  return marks;
}

// src/navigation/passages.js
var CAP = 8;
var ROW = 5;
var SPACE = (1 + CAP) * ROW;
function overlaps(words, width2 = 4, reach = 7) {
  const n = words.length, offsets = Array(n), seen = /* @__PURE__ */ new Map();
  let any = false;
  function add(i, j) {
    const d = j - i;
    if (Math.abs(d) < width2) return;
    const end = Math.min(n, n - d, i + width2 + reach);
    for (let k = Math.max(0, -d, i - reach); k < end; k++) {
      const row = offsets[k] ??= [];
      if (row.length < CAP && !row.includes(d)) {
        row.push(d);
        any = true;
      }
    }
  }
  const keys = [], counts = /* @__PURE__ */ new Map();
  for (let i = 0; i <= n - width2; i++) {
    const k = words.slice(i, i + width2).join(" ");
    keys.push(k);
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (counts.get(k) < 2 || counts.get(k) > CAP + 1) continue;
    let indices = seen.get(k);
    if (!indices) seen.set(k, indices = []);
    for (const j of indices) {
      add(i, j);
      add(j, i);
    }
    if (indices.length < CAP) indices.push(i);
  }
  return any ? offsets : null;
}
function comparisons(words, copies = overlaps(words)) {
  if (!copies) return null;
  const values = new Float32Array(SPACE);
  return ({ scout, edge }) => {
    const g = scout.peak, alternatives = copies[g];
    if (!alternatives) return null;
    const p = scout.mass;
    function compare(j, k2) {
      const a = edge(j);
      values[k2] = j;
      values[k2 + 1] = Math.log(1e-10 + p[j] + 0.3 * ((p[j + 1] ?? 0) + (p[j - 1] ?? 0)));
      values[k2 + 2] = Math.log(1e-3 + a[14] + 0.33 * (a[13] + a[15]));
      values[k2 + 3] = Math.log(1e-3 + a[17]);
      values[k2 + 4] = Math.log(1e-3 + a[2] + a[8] + a[20]);
    }
    values.fill(0);
    compare(g, 0);
    let k = ROW;
    for (const d of alternatives) {
      compare(g + d, k);
      k += ROW;
    }
    if (k < SPACE) values[k] = -1;
    return values;
  };
}

// src/navigation/contrast.js
function contrast(words, {
  wrong = 0.2,
  slope = 0.55,
  universal = 0.02,
  quiet = 0.85,
  forget = 0.996,
  limit = 80,
  common = 0,
  neighbor = 0.65,
  center = 1,
  floor = 0,
  reset = 10,
  decay = 1
} = {}) {
  const n = words.length;
  const charge = new Float32Array(2 * n), stamp = new Float64Array(2 * n);
  const position = new Int32Array(2 * n);
  let t = 0;
  function read(i, j) {
    const k = n + i - j;
    if (Math.abs(j - position[k]) > reset || t - stamp[k] > 400) return 0;
    return charge[k] * Math.pow(forget, t - stamp[k]);
  }
  function write(i, j, v) {
    const k = n + i - j;
    const a = Math.max(-limit, Math.min(limit, v));
    charge[k] = a;
    position[k] = j;
    stamp[k] = t;
    charge[2 * n - k] = -a;
    position[2 * n - k] = i;
    stamp[2 * n - k] = t;
  }
  function update(x, e) {
    t++;
    if (!e || e[0] < 0 || x[105] > quiet) return;
    const g = e[0];
    for (let k = ROW; k < e.length && e[k] >= 0; k += ROW) {
      const b = e[k];
      const diff = words[g] !== words[b];
      const l = words[g - 1] !== words[b - 1], r = words[g + 1] !== words[b + 1];
      const a = diff ? center : l || r ? neighbor : common;
      if (a === 0) continue;
      const acoustic2 = e[2] - e[k + 2] + wrong * (e[k + 3] - e[3]) + slope * (e[4] - e[k + 4]);
      const prior = universal * (e[1] - e[k + 1]);
      const value = Math.max(-3, Math.min(3, acoustic2 + prior - floor));
      write(g, b, decay * read(g, b) + a * value);
    }
  }
  return { update, read };
}
function counterpart(words, anchor, offsets, {
  cost = 8,
  normal = 0,
  safe = 5,
  span = 48,
  reach = 1.7,
  edge = 16,
  proof = 5,
  tail = 220,
  allow = 4,
  match = 2,
  similar = 0,
  reachText = 26,
  continuity = 0,
  resolve = 0,
  ...options
} = {}) {
  const { update, read } = contrast(words, options);
  const n = words.length;
  let last = anchor, shift = 0, source = -1, age = 0;
  return (w, x, e) => {
    update(x, e);
    age++;
    if (w < 0) return -1;
    if (resolve && age < tail && Math.abs(w - last) > 1 && Math.abs(w - last) <= resolve) {
      const g = x[7];
      if (g === x[6] && g === x[3] && Math.abs(g - last) >= edge && offsets[g]) {
        for (const d2 of offsets[g]) {
          const alt = g + d2;
          if (Math.abs(alt - last) <= 1 && words[g] === words[alt] && read(g, alt) <= cost) {
            source = g;
            shift = d2;
            age = 0;
            return last = alt;
          }
        }
      }
    }
    if (age > tail || Math.abs(w - source) > allow || w + shift < 0 || w + shift >= n) shift = 0;
    if (shift && (!offsets[w]?.includes(shift) || read(w, w + shift) > cost + proof)) shift = 0;
    const d = Math.abs(w - last);
    if (!shift && d >= edge && offsets[w]) {
      let best = -Infinity;
      for (const delta of offsets[w]) {
        const alternate = w + delta;
        const move = Math.abs(alternate - last);
        if (move > span || reach * move >= d) continue;
        let count = 0;
        for (let j = -2; j <= 2; j++) if (words[w + j] && words[w + j] === words[alternate + j]) count++;
        if (count < match) continue;
        if (similar && move > safe) {
          let total = 0;
          for (let j = -reachText; j <= reachText; j++) {
            if (words[w + j] && words[alternate + j] === words[w + j]) total++;
          }
          if (total < similar) continue;
        }
        const advantage = read(w, alternate);
        const bias = move <= 1 ? continuity : 0;
        const objective = (move <= safe ? cost + bias : normal) - advantage;
        if (objective >= 0 && objective > best) {
          best = objective;
          shift = delta;
        }
      }
    }
    age = 0;
    source = w;
    last = w + shift;
    return last;
  };
}

// src/navigation/bearing.js
function bearing({
  level = 0.5,
  scale = 1,
  rate = 9e-3,
  start = 0.55,
  tax = 0,
  ahead = 30,
  back = 0,
  remote = 6,
  edge = 12,
  short = 16,
  boost = 17,
  minimum = 0,
  close = 0,
  burst = 0,
  decay = 0.983,
  dilute = 0,
  light = 0,
  slack = 0,
  fade = 170,
  steady = 0.9,
  low = 0.12,
  response = null
} = {}) {
  let quality = start, charge = 0, coverage = 0, point = -1, last = -1, tenure = 0, age = 0;
  let legibility = 0.47, stress = 0;
  function update(x, ids, y, held) {
    const center = x[3] >= 0 ? x[3] : ids[0];
    const sig = (w) => Number(Math.abs(w - center) < 2);
    const count = sig(x[0]) + sig(x[6]) + sig(x[7]);
    const z = ids.indexOf(center);
    const weak = y[4] + y[5];
    const good = count >= 2 && z >= 0 && x[3] === center && y[z] + 0.5 * y[25 + 5 * z] > 0.67;
    if (x[105] < 0.9) {
      quality += rate * (Number(good) - quality);
    }
    let weight = Math.min(1, Math.max(0, (level - quality) * scale));
    if (response) {
      const { target = 0.4, range = 0.12, memory = 5e-3, base = 0.35 } = response;
      legibility += memory * (x[107] - legibility);
      stress = Math.min(1, Math.max(0, (target - legibility) / range));
      weight += stress * (1 - weight) * base;
    }
    const speaks = x[105] < steady;
    if (center === held || Math.abs(center - point) > 1) {
      charge = coverage = tenure = 0;
      last = -1;
    }
    if (center === point + 1 && tenure > 5 && last !== point) {
      if (coverage > 3) charge += boost;
      last = point;
      tenure = 0;
      coverage = 0;
    }
    point = center;
    tenure++;
    age++;
    if (speaks && center !== held && z >= 0) {
      const reliability = y[z] + 0.43 * y[25 + z * 5] - 1.6 * y[23 + z * 5] - 0.66 * weak;
      const credit = reliability + 0.18 * count + 0.17 * Number(center === x[3]) - 0.63;
      charge = Math.max(0, charge * decay + credit);
      if (credit > 0.28) coverage++;
    }
    return weight;
  }
  function approve(w, held, x, ids, y, dark, weight) {
    const d = w - held, n = Math.abs(d);
    if (w < 0 || d >= -1 && d < 2) return true;
    const j = ids.indexOf(w);
    if (j < 0) return false;
    const far = n >= edge;
    const burden = far ? remote : d < 0 ? back : d === 2 ? close : ahead;
    const quiet = Math.min(1, Math.max(0, (dark - fade) / 80));
    const cold = age < short && far ? burst : 0;
    const ease = response && d > 0 && !far ? stress * response.catchUp : 0;
    const cost = (cold + burden * (minimum + weight * (1 - minimum))) * (1 - 0.8 * quiet) * (1 - ease);
    const strong = y[23 + 5 * j] < low && x[3] === w && x[134] > 0.4;
    return (Math.abs(point - w) <= 1 ? charge : 0) >= cost * (strong ? 1 - slack : 1);
  }
  return {
    update,
    approve,
    tax,
    dilute,
    light,
    get relief() {
      return response ? stress * response.release : 0;
    }
  };
}

// src/navigation/arrival.js
function patterns(words, width2 = 4) {
  const seen = /* @__PURE__ */ new Map(), alias = new Uint8Array(words.length);
  for (let j = 0; j <= words.length - width2; j++) {
    const key = words.slice(j, j + width2).join(" ");
    const k = seen.get(key);
    if (k !== void 0 && k + width2 <= j) {
      alias.fill(1, j, j + width2);
      alias.fill(1, k, k + width2);
    }
    if (k === void 0) seen.set(key, j);
  }
  return alias;
}
function arrival(words, {
  edge = 9,
  run = 4,
  width: width2 = 4,
  repeat = 4,
  allow = 0.12,
  proof = 0.28,
  pre = 0.44,
  both = 1,
  trust = 0.74,
  bare = 14,
  ago = 60,
  healthy = 0,
  decay = 0.992,
  initial = 1,
  history: history2 = 0
}) {
  const alias = patterns(words, width2);
  let quality = initial, activity = 0;
  let point = -1, t = 0, progress = 0, rank = 0, other = 0, active = 0;
  return (x, ids, y, held) => {
    const g = x[7], far = g - held;
    if (healthy) {
      const k = ids.indexOf(held);
      const close = Math.abs(x[0] - held) < 2 && Math.abs(g - held) < 2;
      const strong = k >= 0 && y[k] + 0.5 * y[k * 5 + 25] > 0.7;
      const established = Number(close && x[3] >= 0 && strong);
      if (x[105] < 0.95) quality = decay * quality + (1 - decay) * established;
      activity = established ? activity + 1 : activity;
      if (quality < healthy && activity >= history2) {
        point = -1;
        t = progress = rank = other = active = 0;
        return -1;
      }
    }
    if (Math.abs(far) < edge) {
      point = -1;
      t = progress = rank = other = active = 0;
      return -1;
    }
    if (g !== point && g !== point + 1) t = progress = rank = other = active = 0;
    if (g === point + 1 && rank > 3) progress++;
    if (g !== point) rank = 0;
    point = g;
    rank++;
    const matches = (k) => Number(Math.abs(k - g) < 2);
    const allies = matches(x[0]) + matches(x[6]);
    if (x[105] < 0.9 && x[134] > -0.19) {
      t++;
      other += allies;
      if (allies) active++;
    }
    const j = ids.indexOf(g);
    const extra = alias[g] ? repeat : 1;
    const ready = t >= run * extra && other >= both * run * extra;
    if (!ready && !(t >= bare * extra && progress && active >= 3 && x[134] > 0.2)) return -1;
    if (j < 0) return -1;
    const support = y[j] + 0.38 * y[25 + j * 5];
    const observed = x[3] === g;
    if (y[23 + 5 * j] > allow || support < (observed ? proof : pre)) return -1;
    if (!allies && support < trust && t < ago) return -1;
    return g;
  };
}

// src/navigation/coast.js
function coast(anchor, {
  span = 7,
  close = 7,
  long = 7,
  against = 18,
  minimum = 5,
  stale = 120,
  outside = 0.12,
  credible = 0.36,
  near = 8,
  quick = 0.28,
  cold = 6,
  skip = 0.26,
  retreat = 0
} = {}) {
  const recent = new Int32Array(span).fill(anchor);
  let t = 0, point = -1, force = 0, match = 0, miss = 0, votes = 0;
  return (x, ids, y, held, best, dark) => {
    if (Math.abs(held - recent[(t + span - 1) % span]) > 2) recent.fill(held);
    const old = recent[t];
    recent[t] = held;
    t = (t + 1) % span;
    const w = ids[best], d = w - held, drift = Math.max(w - old, d);
    const directional = d > 0 && drift >= 2 || d < 0 && retreat > 0;
    if (!directional) {
      point = -1;
      force = match = miss = votes = 0;
      return true;
    }
    const wide = d < 0 || drift >= 3;
    const adjacent = point === w || point === w - 1 && point >= 0;
    if (!adjacent) {
      force = match = miss = votes = 0;
    }
    const z = 21 + 5 * best;
    const risk = wide ? y[z + 2] : y[z + 3];
    const away = y[4] + y[5];
    const agrees = (a) => Math.abs(a - w) < 2;
    const opposition = (a) => Math.abs(a - old) <= 1 && Math.abs(a - w) > 1;
    const on = Number(agrees(x[0])) + Number(agrees(x[6])) + Number(agrees(x[7]));
    const off = Number(opposition(x[0])) + Number(opposition(x[6])) + Number(opposition(x[7]));
    const claimed = x[3] === w;
    const evidence = y[best] + 0.5 * y[z + 4] + 0.16 * on + 0.32 * Number(claimed) - 0.48 - risk - 0.44 * away;
    const strong = on >= 2 && claimed;
    force = Math.max(0, force * 0.982 + evidence);
    match = strong ? match + 1 : Math.max(0, match - 0.85);
    votes = on >= 2 ? votes + 1 : Math.max(0, votes - 0.56);
    miss = off ? Math.min(1, miss + 0.25) : miss * 0.9;
    point = w;
    const released = Math.min(1, Math.max(0, (dark - stale) / 80));
    const bonus = drift > near && strong && risk < 0.025 ? quick : 1;
    let ok;
    if (!wide) {
      const high = y[z + 1] > skip && y[best] < 0.9;
      ok = force >= close * (1 - 0.6 * released) && (!high || match > close * 1.6);
    } else {
      const base = (d < 0 ? retreat : long) * bonus + against * miss;
      const floor = base * (1 - 0.7 * released);
      const enough = votes >= minimum * bonus || match >= cold * bonus;
      const clear = risk < outside || force > base * 2;
      ok = force >= floor && enough && clear && (claimed || y[best] > credible);
    }
    return ok;
  };
}

// src/navigation/navigator.js
function navigator(anchor, {
  lead,
  margin = 0.07,
  window,
  near,
  returning,
  local,
  moving,
  travel,
  ballast,
  advance,
  confirm,
  grace,
  twins,
  bridge: bridge2,
  free,
  forget,
  express,
  price,
  long,
  deadline,
  short,
  relevance,
  guard,
  rapid,
  speed
}, words) {
  const forward = 0.075, trail = 0.1, lift = 0.33, drop = 8, reverse = 0.36, fade = 0.94, friction = 1.8;
  const reliable = speed ? bearing(speed) : null;
  const arrived = rapid ? arrival(words, rapid) : null;
  const canMove = guard ? coast(anchor, guard) : null;
  let held = anchor, shown = -1, last = -1, age = 100, lit = 0, empty2 = 0;
  let challenger = -1, charge = 0, rank = 0, strong = 0, release = 0;
  let protection = 1, dark = 0;
  let paired = 0, verified = false;
  function parallel2(w) {
    if (!twins || Math.abs(w - held) < 4) return -1;
    for (let i = held; i <= held + 1; i++) {
      if (words[i] !== words[w]) continue;
      let j = 1, k = 1;
      while (j < 6 && i >= j && words[i - j] === words[w - j]) j++;
      while (k < 3 && words[i + k] && words[i + k] === words[w + k]) k++;
      if (j + k - 1 >= twins) return i;
    }
    return -1;
  }
  function candidate(w) {
    return Math.abs(w - held) <= 1;
  }
  return (x, ids, y) => {
    const raw = x[3], outside = y[4] + y[5], gap = y[6];
    const poor = reliable?.update(x, ids, y, held) ?? 0;
    const relax = poor ? Math.max(0.03, 1 - poor * (reliable.dilute + reliable.relief)) : 1;
    age++;
    if (shown >= 0) {
      lit++;
      dark = 0;
    } else dark++;
    const tracking = (Number(candidate(x[0])) + Number(candidate(x[6])) + Number(candidate(x[7]))) / 3;
    protection = fade * protection + (1 - fade) * tracking * (1 - outside);
    let best = -1, top = -Infinity, keep = 0, support = 0, runner = -1;
    for (let i = 0; i < 4; i++) {
      const w = ids[i];
      if (w < 0) continue;
      const d2 = w - held, z = 21 + 5 * i;
      const now = y[i], recent = y[z + 4];
      let value = now + trail * recent + (raw === w ? forward : 0);
      if (d2 === 0) {
        keep = value;
        support = now + 0.28 * recent;
      } else {
        if (d2 > 0) value -= lead * relax * y[z] + (d2 > 1 ? near * y[z + 1] : 0);
        if (y.length > 41) {
          const a = 41 + 5 * i;
          value += deadline * y[a + 1] + short * y[a + 2];
          if (d2 > 0) value -= long * relax * y[a];
        }
        if (d2 < 0) {
          value -= reverse;
          if (d2 === -1) value -= returning * protection;
        }
        if (poor && d2 === 1) value += poor * reliable.light * recent;
        if (poor && d2 > 1) value -= poor * reliable.tax;
        if (w === last && age < 18) value -= 0.46;
        if (raw !== w && d2 !== 1) value -= 0.22;
        if (shown >= 0) value -= margin;
      }
      if (d2 === 1) runner = i;
      if (value > top) {
        top = value;
        best = i;
      }
    }
    const word = ids[best], d = word - held;
    const point = d < 0 || d > 1 ? word : ids[0];
    const change = point - held;
    let jump = false;
    if (change < 0 || change > 1) {
      const slot2 = d < 0 || d > 1 ? best : 0;
      const j = 21 + slot2 * 5;
      const far = y[j + 2];
      const moves = point === challenger + 1 && challenger >= 0;
      if (Math.abs(point - challenger) > 1) {
        charge = 0;
        rank = 0;
        strong = 0;
      }
      const agreement = (Number(Math.abs(x[0] - point) < 2) + Number(Math.abs(x[6] - point) < 2) + Number(Math.abs(x[7] - point) < 2)) / 3;
      const good = y[slot2] + 0.48 * y[j + 4];
      const gain = good + 0.35 * agreement - 0.18 - friction * far - 0.45 * outside;
      if (moves && rank > 3 && strong > 1) {
        charge += advance;
        rank = 0;
      }
      charge = Math.max(0, 0.987 * charge + gain);
      strong = gain > 0.6 ? strong + 1 : Math.max(0, strong - 0.5);
      rank++;
      challenger = point;
      const threshold = change === 2 ? moving : change === -1 ? local : travel + ballast * protection;
      const lost = Math.min(1, Math.max(0, (dark - free) / forget));
      const floor = (1 - lost) * threshold + lost * price;
      const backed = agreement > 0.65 && gain > 0.8 && protection < 0.3;
      jump = charge >= floor * (backed ? 1 - express : 1) && far <= confirm + 0.32 * lost && good > 0.3 - 0.1 * lost;
    } else {
      challenger = -1;
      charge = rank = strong = 0;
    }
    let accept = top > outside * 0.27;
    if (raw < 0 || shown < 0) {
      const cut = shown < 0 ? lift + 0.37 * outside + 0.07 * gap : 0.16 + 0.46 * outside + 0.06 * gap;
      if (top < cut && !(shown < 0 && word === raw && top > 0.22)) accept = false;
    }
    let next = word;
    const safe = canMove?.(x, ids, y, held, best, dark) ?? true;
    if (d > 1 || d < 0 || !safe) {
      jump &&= safe;
      const match = parallel2(word);
      if (match >= 0 && !jump) next = match;
      else if (!jump) {
        accept = false;
        if (bridge2 && d === 2 && runner >= 0 && y[runner] > bridge2 && y[runner] > keep && y[21 + 5 * runner] < 0.12) {
          next = held + 1;
          accept = true;
        }
      }
    }
    const destination = arrived?.(x, ids, y, held) ?? -1;
    if (destination >= 0) {
      next = destination;
      accept = true;
    }
    if (reliable && accept && !reliable.approve(next, held, x, ids, y, dark, poor)) accept = false;
    let unrelated = false;
    if (relevance?.opening) {
      if (!verified) {
        const j = ids.indexOf(raw);
        if (raw >= 0 && j >= 0 && y[j] + 0.5 * y[25 + 5 * j] > 0.6 && y[5] < 0.08) paired++;
        else paired = Math.max(0, paired - 0.6);
        verified = paired >= relevance.opening || x[5] > 0;
      }
      if (!verified && raw < 0 && (y[5] > relevance.off || x[17] > relevance.out)) {
        accept = false;
        unrelated = true;
      }
    }
    if (accept) {
      if (next !== held) {
        if (Math.abs(next - held) > 1) protection = 0.8;
        last = held;
        held = next;
        age = 0;
      }
      empty2 = release = 0;
      return shown = next;
    }
    if (raw < 0 && support < 0.16 || outside > 0.75 || gap > 0.96) empty2++;
    else empty2 = 0;
    if (raw !== held && keep < 0.07 && d !== 0) release++;
    else release = 0;
    if (unrelated || empty2 >= drop && lit >= window || empty2 >= drop * 2 || release >= grace) {
      lit = 0;
      shown = -1;
    }
    return shown;
  };
}

// src/navigation/listen.js
function correction(raw, w) {
  if ((raw.display ?? -1) === w) return raw;
  if (w >= 0) return { display: w, state: "held", evidence: false };
  return { display: null, state: "uncertain", evidence: false };
}
function floats(bytes) {
  const data = bytes.byteOffset % 4 ? Uint8Array.from(bytes) : bytes;
  return new Float32Array(data.buffer, data.byteOffset, data.byteLength / 4);
}
function createListener({ decoder: spec, decoderBytes: bytes, stats, phrasing: script }, open) {
  const embeddings = /* @__PURE__ */ new Map();
  let at = 0;
  const parts = spec.models.map((model) => {
    const start = at;
    at += model.bytes;
    return { model, weights: floats(bytes.subarray(start, at)), packed: /* @__PURE__ */ new Map() };
  });
  if (!parts.length || at !== bytes.length) throw Error("Invalid decoder layout");
  const controller = (context, module, observePacket) => {
    const { anchor, words } = context;
    const sample = observe(context), locate2 = coordinates(anchor);
    const spectrum = new Uint8Array(48);
    const extra = meter(context, stats);
    const text = words.map(
      ({ start, end }) => context.source.slice(start, end).toLowerCase().replaceAll("’", "'")
    );
    const pauses = phrasing(module, script, spec.script, stats, embeddings)(text);
    const models = parts.map((p) => locus(module, p.weights, p.model, p.packed));
    const marks = punctuation(context);
    const choose = navigator(anchor, spec.policy, text);
    const quick = navigator(
      anchor,
      {
        ...spec.policy,
        speed: null,
        guard: null,
        near: 0.08,
        moving: 1,
        advance: 5,
        travel: 3,
        ballast: 1,
        margin: 0.02
      },
      text
    );
    const offsets = overlaps(text);
    const compare = offsets ? comparisons(text, offsets) : null;
    const resolve = offsets ? counterpart(text, anchor, offsets, spec.policy.cross) : null;
    return (tick) => {
      const x = sample(tick);
      for (let i = 0; i < 48; i++) spectrum[i] = 112 + 32 * tick.h.spectral[i];
      const row = locate2(x, tick.grid, spectrum, words.length);
      row.extra = extra(x, row.ids);
      row.phrasing = pauses(row.ids);
      row.marks = marks;
      row.pitch = tick.h.pitch;
      const y = models[0](row);
      for (let i = 1; i < models.length; i++) {
        const other = models[i](row);
        for (let j = 0; j < y.length; j++) y[j] += other[j];
      }
      if (models.length > 1) for (let j = 0; j < y.length; j++) y[j] /= models.length;
      const w = choose(x, row.ids, y);
      const position = resolve ? resolve(w, x, compare(tick.h)) : w;
      const fast = quick(x, row.ids, y);
      if (tick.t % 20 === 0) {
        const slots = [];
        for (let i = 0; i < 4; i++) {
          slots.push([row.ids[i], y[i], y[21 + 5 * i], y[23 + 5 * i], y[25 + 5 * i], y[41 + 5 * i]]);
        }
        observePacket({
          position,
          fast,
          raw: x[3],
          peaks: [x[0], x[6], x[7]],
          quiet: x[2],
          outside: y[4] + y[5],
          gap: y[6],
          voice: x[105],
          clarity: x[107],
          slots
        });
      }
      return correction(tick.originalDecision, position);
    };
  };
  return (source, script2, anchor, notify) => open(source, script2, anchor, (ctx, module) => controller(ctx, module, notify));
}

// src/viewport/search.js
function searchView(base, make, anchor) {
  let recent = anchor, build, pending, bridge2, count = 0;
  function hint(range) {
    pending = bridge2 = null;
    if (range == null) return;
    const [left, right] = range;
    if (right - left >= 192 || recent >= left - 4 && recent <= right + 4) return;
    build ??= make();
    if (!build.repeated(left, right)) return;
    pending = {
      left,
      right,
      locate: build(left, right, recent),
      ticks: 0,
      active: 0,
      gain: 0,
      margin: 0,
      last: -100,
      run: 0,
      inside: 0
    };
    return true;
  }
  function push(pcm) {
    if (!(pcm instanceof Int16Array) || pcm.length !== 640) throw Error("Expected one 40 ms packet");
    count += 40;
    let e = base.stepPcm(pcm);
    if (e.display != null) recent = e.display;
    if (bridge2) {
      const p = bridge2;
      for (let i = 0; i < 640; i += 160) {
        const r = p.locate(pcm.subarray(i, i + 160));
        if (r && r.sil < 0.82 && r.word <= p.right && r.word >= p.last - 1 && r.word <= p.last + 2 && r.mass > 0.3) {
          p.last = r.word;
          p.fresh = count;
        }
      }
      if (e.display === p.last && e.evidence) bridge2 = null;
      if (bridge2 && count - p.fresh <= 120 && e.display !== p.last) {
        recent = p.last;
        e = { display: recent, evidence: false, state: "held" };
      }
      if (count >= p.until) bridge2 = null;
    }
    if (pending) {
      const p = pending;
      if (e.display != null && e.display >= p.left && e.display <= p.right) {
        if (++p.inside >= 3) {
          pending = null;
        }
      } else p.inside = 0;
      for (let i = 0; pending && i < 640; i += 160) {
        const r = p.locate(pcm.subarray(i, i + 160));
        p.ticks++;
        if (!r || r.sil > 0.78) continue;
        p.active++;
        p.gain += r.gain;
        p.margin += r.gain - r.rival;
        p.run = r.mass >= 0.5 ? r.word >= p.last && r.word <= p.last + 1 ? p.run + 1 : 1 : 0;
        p.last = r.word;
        if (r.word > p.right) {
          p.run = 0;
          continue;
        }
        if (p.active < 14 || p.run < 3 || p.gain < 5 || r.mass < 0.52 || r.support < 0.78 || p.margin < 1.5)
          continue;
        {
          for (let j = i + 160; j < 640; j += 160) {
            p.locate(pcm.subarray(j, j + 160));
          }
          bridge2 = { locate: p.locate, right: p.right, last: r.word, until: count + 960, fresh: count };
        }
        recent = r.word;
        base.seek(recent);
        pending = null;
        e = { display: recent, evidence: false, state: "held" };
      }
      if (pending && p.ticks >= 240) {
        pending = null;
      }
    }
    return {
      capture: count,
      display: e.display,
      evidence: e.evidence,
      state: e.state,
      supportAge: e.supportAge
    };
  }
  return { hint, push };
}

// src/viewport/parallel.js
var inside = (w, r) => r != null && w != null && r[0] <= w && w <= r[1];
function duplicates(text, from, [left, right]) {
  for (let i = Math.max(0, from - 14); i <= from + 18 && i + 5 < text.length; i++) {
    for (let j = left; j + 5 <= right; j++) {
      if (Math.abs(i - j) < 6 || text[i] !== text[j]) continue;
      let n = 1;
      while (n < 6 && text[i + n] === text[j + n]) n++;
      if (n === 6) return true;
    }
  }
  return false;
}
function parallel(open, make, source, anchor) {
  let main = open(anchor), spare, branch, recent = anchor, clock = 0, view, from, local, raw;
  let trip, repeat = false;
  const text = main.words.map((w) => source.slice(w.start, w.end).toLowerCase().replaceAll("’", "'"));
  function accept() {
    branch.live = true;
  }
  const proxy = {
    words: main.words,
    stepPcm(pcm) {
      if (branch) {
        branch.old = branch.reader.stepPcm(pcm);
      }
      raw = main.stepPcm(pcm);
      return raw;
    },
    seek(at) {
      const alias = !repeat && duplicates(text, from, view);
      branch = {
        reader: main,
        old: raw,
        start: clock,
        live: false,
        view,
        from,
        at,
        alias,
        steps: 0,
        last: null,
        against: 0
      };
      if (spare) {
        main = spare;
        spare = null;
        main.seek(at);
      } else main = open(at);
      if (!alias) accept();
    }
  };
  const controller = (at) => searchView(proxy, () => local ??= make(), at);
  let control = controller(anchor);
  function end(restore) {
    if (restore) {
      spare = main;
      main = branch.reader;
      recent = branch.old.display ?? branch.from;
      control = controller(recent);
    } else spare = branch.reader;
    branch = null;
  }
  function hint(range) {
    if (range != null && (!Number.isInteger(range[0]) || !Number.isInteger(range[1]) || range[0] < 0 || range[1] >= text.length || range[0] > range[1]))
      throw RangeError("Invalid word range");
    if (branch) {
      const returnHome = inside(branch.from, range) && !inside(branch.at, range) && !inside(recent, range);
      end(!branch.live || returnHome);
    }
    repeat = !!(trip && range && clock - trip.time >= 800 && clock - trip.time <= 4e3 && inside((range[0] + range[1]) / 2, view) && inside((view[0] + view[1]) / 2, range));
    if (trip && clock - trip.time <= 3600 && inside(trip.at, range) && trip.activity >= 5) {
      main.seek(trip.at);
      recent = trip.at;
      control = controller(recent);
    }
    trip = null;
    view = range && [...range];
    from = recent;
    if (control.hint(view)) trip = { at: from, time: clock, activity: 0 };
  }
  function push(pcm) {
    let e = control.push(pcm);
    clock += 40;
    if (branch) {
      const b = branch;
      if (clock > b.start + 40) {
        if (!b.live && inside(raw.display, b.view) && raw.evidence) {
          if (raw.display !== b.last) {
            b.steps = b.last != null && raw.display === b.last + 1 ? b.steps + 1 : 1;
            b.last = raw.display;
          }
          if (b.old.evidence && !inside(b.old.display, b.view)) b.against++;
          if (b.steps >= 2 && !b.against) accept();
        }
      }
      if (!b.live) e = b.old;
      if (clock >= b.start + 3200) end(!b.live);
    }
    if (trip) {
      if (e.state !== "silent" && clock - trip.time > 320) trip.activity++;
    }
    if (e.display != null) recent = e.display;
    return {
      capture: clock,
      display: e.display,
      evidence: e.evidence,
      state: e.state,
      supportAge: e.supportAge
    };
  }
  return { push, hint };
}

// src/audio/envelope.js
var clip2 = (x, a = -1, b = 1) => Math.max(a, Math.min(b, x));
function acoustics() {
  const filters2 = new Float64Array(4), poles = [0.045, 0.16, 0.41, 0.77];
  let floor, mean, prior;
  return (pcm) => {
    if (pcm.length !== 640) throw RangeError("Expected one 40 ms packet");
    const powers = [0, 0, 0, 0, 0], sub = [0, 0, 0, 0];
    for (let k = 0; k < pcm.length; k++) {
      const v = pcm[k];
      let lo = 0;
      for (let j = 0; j < 4; j++) {
        filters2[j] += poles[j] * (v - filters2[j]);
        powers[j] += (filters2[j] - lo) ** 2;
        lo = filters2[j];
      }
      powers[4] += (v - lo) ** 2;
      sub[Math.floor(k / 160)] += v * v;
    }
    const log = (v) => Math.log(1 + v / 640);
    const level = powers.map(log);
    floor ??= level.slice();
    mean ??= level.slice();
    prior ??= level.slice();
    const out = [];
    for (const [i, v] of level.entries()) {
      out.push(clip2((v - floor[i]) / 6), clip2((v - mean[i]) / 4), clip2((v - prior[i]) / 4));
      floor[i] += (v - floor[i]) * (v < floor[i] ? 0.33 : 9e-3);
      mean[i] += 0.038 * (v - mean[i]);
    }
    prior = level;
    let best = 0;
    for (let lag = 40; lag <= 200; lag += 4) {
      let xy = 0, xx = 1, yy = 1;
      for (let i = 200; i < 640; i += 4) {
        const x = pcm[i], y = pcm[i - lag];
        xy += x * y;
        xx += x * x;
        yy += y * y;
      }
      best = Math.max(best, xy / Math.sqrt(xx * yy));
    }
    for (const lag of [1, 2, 4, 8, 12, 16, 24, 32, 48]) {
      let r = 0;
      for (let i = lag; i < 640; i++) r += pcm[i] * pcm[i - lag];
      out.push(r / (sub[0] + sub[1] + sub[2] + sub[3] + 1));
    }
    for (let i = 1; i < level.length; i++) out.push(clip2((level[i] - level[i - 1]) / 3));
    return [
      ...out,
      best,
      clip2((log(Math.max(...sub)) - log(Math.min(...sub))) / 5),
      clip2((log(sub[3]) - log(sub[0])) / 4)
    ];
  };
}

// src/timing/observations.js
var clamp2 = (v, n = 1) => Math.min(n, Math.max(-n, v));
var root = (v) => Math.sqrt(Math.max(0, v));
var logit2 = (p) => clamp2(Math.log((1e-3 + p) / (1.001 - p)) / 6);
function observer(source, anchor, words) {
  const audio = acoustics();
  const length = words.map((w) => Math.min(1, spellingKey(w).length / 10));
  const punct = words.map((w, i) => +/[.,!?;:]/.test(source.slice(w.end, words[i + 1]?.start)));
  let prev = anchor, age = 0, pace = 0.13, clarity = 0.5;
  return (e, x, pcm) => {
    const top = x.slots.reduce((a, b) => a[1] > b[1] ? a : b);
    const center = top[0] >= 0 ? top[0] : prev;
    const dist = (i) => i == null || i < 0 ? 1 : clamp2((i - center) / 5);
    const delta = center - prev;
    age = delta === 0 ? age + 1 : 0;
    if (delta >= 0 && delta < 3) pace += 0.018 * (delta - pace);
    clarity += 0.02 * (x.clarity - clarity);
    const data = [
      x.gap,
      logit2(x.gap),
      x.voice,
      x.clarity,
      root(x.outside),
      clamp2(x.quiet / 20),
      +e.evidence,
      +(e.display == null),
      clamp2(age / 14),
      clamp2(age / 4),
      pace * 4,
      clarity,
      ...[prev, e.display, x.fast, x.position, x.raw, ...x.peaks].map(dist)
    ];
    for (let j = center - 2; j <= center + 2; j++) {
      const s = x.slots.find((a) => a[0] === j && j >= 0);
      data.push(length[j] ?? 0, punct[j] ?? 0, Number(!!s));
      for (let k = 1; k <= 5; k++) data.push(s ? logit2(s[k]) : 0);
    }
    data.push(...audio(pcm));
    prev = center;
    return { center, data };
  };
}

// src/timing/timing.js
function timing(anchor, count, {
  risk = 1.8,
  expiry = 0.48,
  brief = 0.3,
  distance = 0.8,
  rescue = 0.33,
  away = 0.78,
  caution = 0.68,
  jump = 3,
  credit = 0.22,
  forecast = 0.03,
  back = 1.7,
  step = 40
} = {}) {
  let held = anchor, shown = null, age = 10, dark = 0, streak = 0, previous = null;
  return (record) => {
    const { display, center, p, outside, gap } = record;
    dark = display == null ? dark + step / 40 : 0;
    const home = display ?? held;
    const distant = Math.abs(center - home) > 3;
    const shifted = Math.abs(home - held) > 3;
    let best = null, score = -Infinity, prior = 0, skipped = 0;
    if (!distant || display == null) {
      for (let w = center - 3, j = 0; j < 42; j += 6, w++) {
        if (j >= 12) prior += p[j - 10];
        if (j >= 6 && w > held + 1) skipped += p[j - 2];
        if (w < 0 || w >= count || display != null && Math.abs(w - home) > 3) continue;
        const d = w - held;
        const force = shifted || Math.abs(d) > 3 && distant;
        const change = d !== 0;
        let value = p[j] + credit * p[j + 2] + forecast * p[j + 5];
        if (change) {
          value += expiry * p[j + 4] + 0.05 * p[j + 3] - 0.04;
          if (shown != null && age < 2) value -= brief;
          if (d < 0 && !force) value -= back;
          else value -= risk * p[j + 1] + distance * prior + (force ? 0 : 0.57 * skipped);
        }
        if (value > score) {
          score = value;
          best = w;
        }
      }
    } else if (display != null) best = !shifted && display < held && age < 7 ? held : display;
    if (display == null && best != null) {
      const j = (best - center + 3) * 6;
      const margin = p[j] - 0.9 * p[j + 1] - 0.25 * p[43];
      const consistent = previous != null && best >= previous && best <= previous + 1;
      streak = margin >= rescue && gap <= caution ? consistent ? streak + step / 40 : step / 40 : 0;
      previous = best;
      const far = Math.abs(best - held) > 2;
      const enough = far ? streak >= jump && margin > away : (margin > rescue || shown === best && margin > 0.17) && gap < caution && (dark <= 15 || streak >= 2) && (outside < 0.7 || margin > 0.55);
      if (!enough) best = null;
    } else {
      previous = best;
      streak = 0;
    }
    if (best != null) held = best;
    age = best === shown ? age + step / 40 : step / 40;
    return shown = best;
  };
}

// src/timing/bridge.js
function bridge({ preview = 0.68, confidence = 0.91, hold = 2 } = {}) {
  let last, run = 0, point, age = 0, stale = 0, accepted = false;
  return ({ target, trust, voice, aligned = trust, peak = 0 }) => {
    const audible = target != null && voice > 0.5;
    const contiguous = last != null && target >= last && target <= last + 1;
    const safe = audible && trust >= confidence;
    run = safe ? contiguous ? run + 1 : 1 : 0;
    const first = !accepted && run >= hold;
    accepted ||= first;
    const plausible = audible && trust >= preview && aligned > 0.7 && (peak > 0.32 || contiguous);
    const advance = target != null && target >= point && target <= point + 2;
    if (first || point == null && plausible) {
      point = target;
      age = 1;
      stale = 0;
    } else if (point != null) {
      if (advance && trust >= (accepted ? 0.46 : preview * 0.82)) {
        if (target > point && (age > 1 || peak > 0.68)) {
          age = 0;
          point = target;
        }
        stale = 0;
      } else if (++stale >= (accepted ? 9 : 4)) {
        point = plausible || safe ? target : null;
        stale = 0;
        age = 0;
      }
      age++;
    }
    last = target;
    return { point, first, accepted };
  };
}

// src/timing/stagger.js
function stagger(anchor, count, options) {
  const { blend = 0.32 } = options;
  const select = timing(anchor, count, { ...options, step: 20 });
  let before;
  let buffer;
  return (x) => {
    const previous = before;
    before = { center: x.center, p: x.p.slice() };
    if (!previous || !blend || Math.abs(x.center - previous.center) > 3) return select(x);
    const { p, center } = previous;
    const d = x.center - center;
    buffer ??= new Float32Array(x.p.length);
    buffer.set(x.p);
    const mix = (i, v) => {
      buffer[i] += (v - buffer[i]) * blend;
    };
    for (let k = 0; k < 7; k++) {
      const j = k + d;
      if (j < 0 || j >= 7) continue;
      for (let i = 0; i < 6; i++) mix(6 * k + i, p[6 * j + i]);
      if (p.length >= 164) {
        for (let h = 0; h < 5; h++) {
          for (let offset of [45, 55]) {
            const old = offset + h * 20 + j;
            const fraction = h === 0 || h === 4 ? 0.25 : 0.5;
            mix(offset + h * 20 + k, p[old] + fraction * (p[old + 20] - p[old]));
          }
        }
      }
    }
    mix(42, p[42]);
    mix(43, p[43]);
    return select({ ...x, p: buffer.subarray(0, x.p.length) });
  };
}

// src/timing/pause.js
function coordinates2() {
  let before, age = 0;
  const values = [];
  const clip3 = (x) => Math.round(120 * Math.min(1, Math.max(-1, x)));
  return ({ breath, p, center, gap, display, outside }, base) => {
    const k = base == null ? 9 : base - center + 3;
    age = before === base ? age + 1 : 1;
    values.length = 0;
    values.push(
      ...breath,
      p[42],
      p[43],
      gap,
      outside,
      +Number.isInteger(display),
      base == null ? 1 : (base - center) / 4,
      base != null && before != null ? (base - before) / 2 : 0,
      Math.min(age, 30) / 30,
      Math.min(age, 7) / 7
    );
    before = base;
    for (let j = k - 1; j <= k + 1; j++) {
      for (let i = 0; i < 6; i++) values.push(j < 0 || j >= 7 ? 0 : p[6 * j + i]);
    }
    for (let h = 44; h < 164; h += 20) {
      for (let i = h; i <= h + 10; i += 10) {
        for (let j = k - 1; j <= k; j++) values.push(j < 0 || j >= 7 ? 0 : p[i + j + 1]);
        values.push(p[i + 9]);
      }
    }
    if (values.length !== 76) throw Error("Unexpected pause field count " + values.length);
    return Int8Array.from(values, clip3);
  };
}
function pauseModel(network, settings = {}) {
  const sense = coordinates2(), score = network(), x = new Float32Array(76);
  const { start = 0.78, keep = 0.42, on = 3, off = 1, confirm = 2, minimum = 6, release = 1 } = settings;
  let prior, age = 0, active = false, fired = false, run = 0, low = 0;
  return (record, w) => {
    const raw = sense(record, w);
    for (let k = 0; k < raw.length; k++) x[k] = raw[k] / 120;
    const p = score(x);
    age++;
    if (w !== prior) {
      prior = w;
      age = 1;
      active = fired = false;
      run = low = 0;
    }
    if (w == null || w === 0) return w;
    if (!fired) {
      run = p[on] >= start ? run + 1 : 0;
      if (age >= minimum && run >= confirm) fired = active = true;
    } else if (active) {
      low = p[off] < keep ? low + 1 : 0;
      if (low >= release) active = false;
    }
    return active ? w - 1 : w;
  };
}

// src/timing/phases.js
function phases(open, observe2, anchor, count, options, stop2) {
  let current, armed = false, elapsed = 0, paused = 0;
  const block = new Int16Array(640);
  const shifted = new Int16Array(640);
  let interim, project, repair, last = anchor;
  function wrap(at) {
    const path = open(at);
    let staged = false;
    const next = {
      words: path.words,
      seek(i) {
        staged = false;
        path.seek(i);
      },
      first(pcm) {
        staged = true;
        return path.stepPcm(pcm);
      },
      stepPcm(pcm) {
        current = next;
        const events = path.stepPcm(staged ? pcm.subarray(320) : pcm);
        staged = false;
        return events;
      }
    };
    current = next;
    return next;
  }
  function hint() {
    if (armed) throw Error("Send a viewport hint at a 40 ms boundary");
    paused = 150;
    interim = null;
    project = null;
    repair = null;
  }
  function half(pcm, complete, capture) {
    if (!(pcm instanceof Int16Array) || pcm.length !== 320) throw RangeError("Expected 20 ms of PCM16");
    capture(pcm);
    elapsed += 20;
    if (!armed) {
      armed = true;
      block.set(pcm);
      if (paused) return { capture: elapsed, interim: true, hold: true };
      project ??= stagger(last, count, { ...options, ...options.stagger });
      repair ??= pauseModel(stop2, options.interruption);
      interim ??= observe2();
      shifted.set(pcm, 320);
      const e2 = current.first(pcm);
      const record = interim(e2, shifted);
      return { capture: elapsed, interim: true, estimate: paint(record) };
    }
    block.set(pcm, 320);
    shifted.set(pcm);
    const e = complete(block);
    armed = false;
    if (paused) paused--;
    return e;
  }
  let started = false;
  function paint(record) {
    const w = project(record);
    const revised = repair(record, w);
    if (record.ready) started = true;
    return started ? revised : null;
  }
  function estimate(record, standard) {
    last = standard ?? record.display ?? last;
    return !project || paused ? standard : paint(record);
  }
  return { open: wrap, hint, half, estimate };
}

// src/timing/breath.js
function interruptions(network) {
  const spectrum = new Spectrum();
  const mean = new Float32Array(48), x = new Float32Array(144);
  const classify = network();
  let warm = false;
  return (pcm) => {
    if (pcm.length !== 320) throw RangeError("Expected 20 ms");
    const last = spectrum.step(pcm.subarray(0, 160));
    for (let i = 0; i < 48; i++) x[96 + i] = (last[i] - 122) / 40;
    const frame = spectrum.step(pcm.subarray(160));
    for (let i = 0; i < 48; i++) {
      const v = (frame[i] - 122) / 40;
      mean[i] = warm ? mean[i] + 0.033 * (v - mean[i]) : v;
      x[i] = v;
      x[i + 48] = v - mean[i];
      x[i + 96] = v - x[i + 96];
    }
    warm = true;
    return classify(x);
  };
}

// src/timing/junction.js
var jointInputs = 80;
function junction(forms, frame, center, interruption, target) {
  let j = 0;
  for (let w = center - 3; w <= center + 3; w++) {
    const phones2 = forms[w];
    if (!phones2) {
      target.fill(0, j, j + 8);
      j += 8;
      continue;
    }
    const a = phones2[0], b = phones2[phones2.length - 1];
    for (const group of [frame.late, frame.now, frame.forecast]) {
      target[j++] = phone2(group[a]);
      target[j++] = phone2(group[b]);
    }
    target[j++] = phone2(frame.before[a]);
    target[j++] = phone2(frame.after[b]);
  }
  for (const r of frame.remaining) target[j++] = Math.round(r * 126);
  for (const group of [frame.late, frame.now, frame.forecast]) target[j++] = phone2(group[0]);
  for (const b of interruption) target[j++] = Math.round(b * 126);
  if (j !== jointInputs) throw Error("Unexpected boundary width");
  return target;
}
function phone2(value) {
  return Math.round(18 * Math.log1p(800 * value));
}

// src/core/track.js
var inside2 = (w, [a, b]) => w != null && w >= a && w <= b;
function highlight(options) {
  const follow = bridge(options);
  let age = 0, settled = false;
  return (proposal, range, e, estimate) => {
    const { point } = follow(proposal);
    if (inside2(e.display, range) && e.evidence) settled = true;
    if (++age > 64 || settled || !inside2(point, range) || inside2(estimate, range)) return estimate;
    return point;
  };
}
function track({ listen, locate: locate2, sequence, grid, clock, first, breath, stop: stop2 }, { source, anchor = 0, script }, options) {
  const master = clock(script);
  const { words } = script;
  if (!Number.isInteger(anchor) || anchor < 0 || anchor >= words.length)
    throw RangeError("Invalid anchor");
  let recent = anchor, search, book, x, manual = false;
  const activity = interruptions(breath);
  const joint = new Int8Array(jointInputs);
  let profile;
  const open = (at) => listen(source, script, at, (value) => {
    x = value;
  });
  function observe2(shifted = false) {
    const sense = observer(source, anchor, words);
    const match = shifted ? master.offset() : master;
    const estimate = sequence();
    let verify = first(), age = 0;
    function step(e, pcm) {
      if (!x) throw Error("Missing acoustic observations");
      const { center, data } = sense(e, x, pcm);
      data.push(...match(pcm, center, verify ? anchor : null));
      junction(match.forms, match.frame, center, profile, joint);
      for (const v of joint) data.push(v / 126);
      let ready = true;
      if (verify) {
        const score = verify(match.alternate)[0];
        const cut = e.display == null ? options.onset.solo : options.onset.paired;
        if (e.display != null) age++;
        if (manual || age >= 5 || e.evidence || score >= cut) verify = null;
        else ready = false;
      }
      return {
        center,
        p: estimate(data),
        display: e.display,
        outside: x.outside,
        gap: x.gap,
        ready,
        breath: profile
      };
    }
    return step;
  }
  const cycles = phases(open, () => observe2(true), anchor, words.length, options, stop2);
  const navigation = parallel(cycles.open, () => locate2(script), source, anchor);
  const read = observe2(), choose = timing(anchor, words.length, options);
  function hint(range) {
    if (range != null && (!Number.isInteger(range[0]) || !Number.isInteger(range[1]) || range[0] < 0 || range[1] >= words.length || range[0] > range[1]))
      throw RangeError("Invalid word range");
    cycles.hint();
    navigation.hint(range);
    manual = true;
    search = null;
    if (!range) return;
    const [a, b] = range;
    if (recent >= a - 3 && recent <= b + 3) return;
    if (b - a >= 192) return;
    book ??= grid(script);
    search = { active: 64, range: [a, b], path: book(range), show: highlight(options) };
  }
  function complete(pcm) {
    x = null;
    const e = navigation.push(pcm);
    const record = read(e, pcm);
    let w = choose(record);
    if (!record.ready) w = null;
    if (e.display != null) recent = e.display;
    if (search && e.evidence && inside2(e.display, search.range)) search = null;
    if (search) {
      const z = search;
      const proposal = z.path(pcm);
      w = z.show(proposal, z.range, e, w);
      if (--z.active === 0) search = null;
    }
    return { ...e, rapid: cycles.estimate(record, w) };
  }
  function capture(pcm) {
    profile = activity(pcm);
  }
  const push = (pcm) => cycles.half(pcm, complete, capture);
  return { push, hint, words };
}

// src/core/session.js
function createSession(words, start, open) {
  const block = new Int16Array(320);
  let reader, used, index, position, state, pending, half;
  function seek(at) {
    checkIndex(at, words.length);
    reader = open(at);
    used = 0;
    half = false;
    pending = void 0;
    index = position = null;
    state = "uncertain";
  }
  seek(start);
  function setViewport(first, last) {
    const range = checkViewport(first, last, words.length);
    if (half || used) pending = range;
    else reader.hint(range);
  }
  function step(samples) {
    const event = reader.push(samples);
    half = !!event.interim;
    if (!event.hold) index = half ? event.estimate : event.rapid;
    if (!half) {
      position = event.display;
      state = event.state;
      if (pending !== void 0) {
        reader.hint(pending);
        pending = void 0;
      }
    }
    return {
      timeMs: event.capture,
      index,
      position,
      state,
      interim: half,
      evidenceTimeMs: half || event.supportAge == null ? null : event.capture - event.supportAge,
      held: !!event.hold
    };
  }
  function push(pcm) {
    if (!(pcm instanceof Int16Array)) throw new TypeError("Expected 16 kHz mono PCM as an Int16Array");
    const events = [];
    let offset = 0;
    while (offset < pcm.length) {
      if (!used && offset + block.length <= pcm.length) {
        events.push(step(pcm.subarray(offset, offset + block.length)));
        offset += block.length;
      } else {
        const count = Math.min(block.length - used, pcm.length - offset);
        block.set(pcm.subarray(offset, offset + count), used);
        used += count;
        offset += count;
        if (used === block.length) {
          events.push(step(block));
          used = 0;
        }
      }
    }
    return events;
  }
  return Object.freeze({ words, push, seek, setViewport });
}

// src/model/load.js
async function unpack(bytes) {
  if (!(bytes instanceof Uint8Array)) throw new TypeError("Expected model bytes as a Uint8Array");
  if (!globalThis.crypto?.subtle)
    throw new Error("Model verification requires HTTPS, localhost or Node.js");
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(digest), (v) => v.toString(16).padStart(2, "0")).join("");
  if (hex !== format_default.sha256)
    throw new Error("Read Aloud Tracker model checksum mismatch. Check the package version and asset URL.");
  const sections = {};
  let offset = 0;
  for (const [key, length] of Object.entries(format_default.files)) {
    sections[key] = bytes.subarray(offset, offset + length);
    offset += length;
  }
  if (offset !== bytes.length) throw new Error("Unexpected model layout");
  return sections;
}
async function inflate(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
function projections2(data, module) {
  let offset = 0;
  const result = {};
  for (const [name, { bytes, meta, spec }] of Object.entries(format_default.timing.models)) {
    const raw = decode(data.subarray(offset, offset + bytes), spec);
    offset += bytes;
    const floats2 = new Float32Array(raw.buffer, raw.byteOffset, spec.n);
    const build = name === "filter" ? convolution : recurrent;
    result[name] = meta ? build(meta, floats2, module) : floats2;
  }
  if (offset !== data.length) throw new Error("Unexpected timing model layout");
  return result;
}
async function loadModel(bytes) {
  const data = await unpack(bytes);
  const [kernel2, simd, global, dict, spelling] = await Promise.all([
    WebAssembly.compile(tiled_default),
    WebAssembly.compile(dense_default),
    WebAssembly.compile(global_default),
    inflate(data.lexicon),
    inflate(data.spelling)
  ]);
  const parse = lexicon(dict, spelling);
  const { alignment, decoder, timing: timing2 } = format_default;
  const part = (key) => ({
    bytes: decode(data[key], alignment[key].spec),
    meta: { ...alignment[key].meta, simd, packed: /* @__PURE__ */ new Map() }
  });
  const weights = decode(data.acoustic, alignment.acoustic.spec);
  const edge = part("edge");
  edge.meta.shared = true;
  const scout = { ...part("scout"), module: global };
  const shared = {
    kernel: kernel2,
    weights,
    simd,
    global,
    scout,
    options: { ...alignment.config.scout.neural, uniform: true }
  };
  const pointer = {
    weights: decode(data.pointer, alignment.pointer.spec),
    meta: { ...alignment.pointer.meta, simd, packed: /* @__PURE__ */ new Map() },
    edge,
    scout
  };
  const open = createDecoder({
    kernel: kernel2,
    weights,
    alignment,
    pointer,
    choice: part("choice"),
    advisor: part("advisor")
  });
  const listen = createListener(
    {
      decoder,
      decoderBytes: Uint8Array.from(data.decoder),
      stats: JSON.parse(new TextDecoder().decode(data.pauses)),
      phrasing: new Float32Array(Uint8Array.from(data.phrasing).buffer)
    },
    open
  );
  const { acoustic: acoustic2, clock, words, filter, sequence, first, breath, stop: stop2 } = projections2(
    data.timing,
    simd
  );
  const extra = new Uint8Array(acoustic2.buffer, acoustic2.byteOffset, acoustic2.byteLength);
  const parts = {
    listen,
    locate: localizer(shared),
    sequence,
    first,
    breath,
    stop: stop2,
    clock: createClock(clock, words, simd, extra, shared),
    grid: viewport(surface(clock, words, shared, extra), filter)
  };
  return Object.freeze({
    createSession(text, { start = 0 } = {}) {
      const script = parse(text);
      return createSession(
        script.words,
        start,
        (anchor) => track(parts, { source: text, script, anchor }, timing2.options)
      );
    }
  });
}

// src/inference.js
async function loadModel2(model) {
  if (model instanceof Uint8Array) return loadModel(model);
  const response = await fetch(model, { credentials: "omit", referrerPolicy: "no-referrer" });
  if (!response.ok)
    throw new Error("Read Aloud Tracker model request failed (HTTP " + response.status + ")");
  return loadModel(new Uint8Array(await response.arrayBuffer()));
}

// src/worker.js
var session;
var revision;
self.onmessage = async ({ data }) => {
  try {
    if (data.type === "open") {
      const tracker = await loadModel2(data.model);
      revision = 0;
      session = tracker.createSession(data.text, { start: data.start });
      self.postMessage({ type: "ready", words: session.words.length });
    } else if (data.type === "seek") {
      session.seek(data.index);
      revision = data.revision;
    } else if (data.type === "viewport") {
      session.setViewport(data.first, data.last);
    } else if (data.type === "pcm") {
      const [update] = session.push(data.samples);
      self.postMessage({ type: "update", update, revision });
    }
  } catch (error) {
    self.postMessage({ type: "error", message: error.message });
  }
};
