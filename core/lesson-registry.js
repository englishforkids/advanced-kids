/* ═══════════════════════════════════════════════════════════════════════════
   ADVANCED KIDS 2.0 · РЕЄСТР ІНТЕГРАЦІЇ УРОКІВ (згенеровано tools/scan-lessons.mjs --write)
   model:
     engine     — урок з AK2TaskEngine і window.APP: учні, множники й активні учасники
                  передаються напряму (повна інтеграція Teacher Setup).
     config     — урок читає LESSON_CONFIG.STUDENTS (+ ROUNDS): імена присутніх і множники
                  підставляються перед стартом уроку.
     seed       — урок відновлює збережений стан {students:[…]}: міст записує склад групи.
     compatible — урок без списку учнів: працюють вибір групи, відвідуваність, автозбереження
                  й відновлення стану, оцінювання, Finish Lesson (безпечний сумісний режим).
   key — ключ localStorage, у якому урок зберігає свій стан (для автозбереження в хмару
         й Resume Lesson на іншому пристрої). null → відновлення лише в межах браузера.
   Новий урок за стандартом docs/LESSON-INTEGRATION-STANDARD.md можна додати сюди вручну.
   ═══════════════════════════════════════════════════════════════════════════ */
window.AK_LESSON_REGISTRY = {
 "1": {  "key": "lesson01-state-v1",  "model": "config",  "v": 1
 },
 "5": {  "key": "lesson5-inversion-v1",  "model": "compatible"
 },
 "6": {  "key": "ak-l6-v1",  "model": "compatible"
 },
 "7": {  "key": null,  "model": "compatible"
 },
 "8": {  "key": "lesson08-message-v1",  "model": "compatible"
 },
 "9": {  "key": "lesson09-unsent-v1",  "model": "compatible"
 },
 "10": {  "key": "lesson10-identity-files-v1",  "model": "compatible"
 },
 "11": {  "key": "lesson11-state-v1",  "model": "config",  "rounds": {  "vocab": "vocab",  "reading": "comp",  "speaking": "speak"  },  "gone": true,  "stages": [  "vocab",  "reading",  "speaking"  ]
 },
 "12": {  "key": "lesson12-state-v1",  "model": "config",  "rounds": {  "vocab": "recall",  "reading": "read",  "grammar": "gram",  "speaking": "speak"  },  "gone": true,  "stages": [  "vocab",  "reading",  "grammar",  "speaking"  ]
 },
 "13": {  "key": "ak-lesson13-v1",  "model": "compatible"
 },
 "14": {  "key": "lesson14-v2",  "model": "seed",  "v": 2
 },
 "15": {  "key": "lesson15-mixed-v2",  "model": "compatible"
 },
 "16": {  "key": "lesson16-v2-state",  "model": "seed",  "gone": true
 },
 "17": {  "key": "lesson17-v2",  "model": "engine",  "v": 1,  "stages": [  "vocab",  "listening",  "speaking"  ],  "stageMap": {  "recall": "vocab",  "v1": "vocab",  "v2": "vocab",  "v3": "vocab",  "listening": "listening",  "speaking": "speaking"  }
 },
 "18": {  "key": "lesson18-v2",  "model": "engine",  "v": 1,  "stages": [  "vocab",  "grammar",  "speaking"  ],  "stageMap": {  "vocab": "vocab",  "grammar": "grammar",  "verbs": "grammar",  "speaking": "speaking"  }
 },
 "19": {  "key": "lesson19-v2",  "model": "engine",  "v": 1,  "stages": [  "warmup",  "vocab",  "listening",  "grammar",  "speaking"  ],  "stageMap": {  "warmup": "warmup",  "vocab": "vocab",  "listening": "listening",  "grammar": "grammar",  "speaking": "speaking"  }
 },
 "20": {  "key": "lesson20-escape-v1",  "model": "compatible"
 },
 "21": {  "key": "lesson21-squad-v1",  "model": "compatible"
 },
 "22": {  "key": "lesson22-state-v1",  "model": "compatible"
 },
 "23": {  "key": "lesson23-state-v1",  "model": "config",  "gone": true
 },
 "24": {  "key": "lesson24-state-v1",  "model": "config",  "rounds": {  "vocab": "vocab",  "fa": "fa"  },  "gone": true,  "stages": [  "vocab",  "fa"  ]
 },
 "25": {  "key": "lesson25-state-v1",  "model": "config",  "rounds": {  "vocab": "vocab",  "listening": "listen",  "fix": "fix",  "speaking": "speak"  },  "gone": true,  "stages": [  "vocab",  "listening",  "fix",  "speaking"  ]
 },
 "26": {  "key": "lesson26-state-v1",  "model": "config",  "rounds": {  "warmup": "warm",  "word": "word",  "reading": "read",  "grammar": "gram",  "speaking": "speak"  },  "gone": true,  "stages": [  "warmup",  "word",  "reading",  "grammar",  "speaking"  ]
 },
 "27": {  "key": "lesson27-state-v1",  "model": "config",  "rounds": {  "hook": "hook",  "vocab": "vocab",  "listening": "listen",  "speaking": "speak"  },  "gone": true,  "stages": [  "hook",  "vocab",  "listening",  "speaking"  ]
 },
 "28": {  "key": "lesson28-state-v1",  "model": "config",  "rounds": {  "vocab": "vocab",  "reading": "read",  "speaking": "speak"  },  "gone": true,  "stages": [  "vocab",  "reading",  "speaking"  ]
 },
 "29": {  "key": "lesson29-state-v1",  "model": "config",  "rounds": {  "listening": "listen",  "grammar": "gram",  "speaking": "speak"  },  "gone": true,  "stages": [  "listening",  "grammar",  "speaking"  ]
 },
 "30": {  "key": "lesson30-state-v1",  "model": "config",  "v": 1
 },
 "31": {  "key": "lesson31-state-v1",  "model": "config",  "v": 1
 },
 "32": {  "key": "lesson32-state-v1",  "model": "config",  "v": 1
 },
 "33": {  "key": null,  "model": "config"
 },
 "34": {  "key": "lesson34-v1",  "model": "compatible",  "v": 1
 },
 "35": {  "key": "ak2-lesson35-v1",  "model": "engine",  "v": 1,  "stages": [  "warmup",  "vocab",  "reading",  "grammar",  "speaking",  "listening"  ],  "stageMap": {  "warmup": "warmup",  "vocab": "vocab",  "reading": "reading",  "grammar": "grammar",  "speaking": "speaking",  "listening": "listening"  }
 },
 "36": {  "key": "lesson36-v1",  "model": "engine",  "v": 1,  "stages": [  "warmup",  "vocab",  "listening",  "grammar",  "speaking"  ],  "stageMap": {  "warmup": "warmup",  "vocab": "vocab",  "listening": "listening",  "grammar": "grammar",  "speaking": "speaking"  }
 },
 "37": {  "key": "lesson37-v1",  "model": "engine",  "v": 1,  "stages": [  "warmup",  "vocab",  "listening",  "speaking"  ],  "stageMap": {  "warmup": "warmup",  "vocab": "vocab",  "listening": "listening",  "speaking": "speaking"  }
 },
 "38": {  "key": "lesson38-v1",  "model": "engine",  "v": 1,  "stages": [  "warmup",  "vocab",  "reading",  "grammar",  "speaking"  ],  "stageMap": {  "warmup": "warmup",  "vocab": "vocab",  "reading": "reading",  "grammar": "grammar",  "speaking": "speaking"  }
 },
 "39": {  "key": "lesson39-v1",  "model": "engine",  "v": 1,  "stages": [  "warmup",  "vocab",  "grammar",  "listening",  "speaking"  ],  "stageMap": {  "warmup": "warmup",  "vocab": "vocab",  "grammar": "grammar",  "listening": "listening",  "speaking": "speaking"  }
 },
 "40": {  "key": "lesson40-v1",  "model": "engine",  "v": 1,  "stages": [  "warmup",  "vocab",  "reading",  "grammar",  "speaking"  ],  "stageMap": {  "warmup": "warmup",  "vocab": "vocab",  "reading": "reading",  "nominal": "grammar",  "conditional": "grammar",  "relative": "grammar",  "speaking": "speaking"  }
 },
 "41": {  "key": "lesson41-v1",  "model": "engine",  "v": 1,  "stages": [  "warmup",  "vocab",  "listening",  "speaking"  ],  "stageMap": {  "warmup": "warmup",  "vocab": "vocab",  "listening": "listening",  "speaking": "speaking"  }
 },
 "42": {  "key": "lesson42-v1",  "model": "engine",  "v": 1,  "stages": [  "warmup",  "vocab",  "grammar",  "reading",  "speaking"  ],  "stageMap": {  "warmup": "warmup",  "vocab": "vocab",  "discovery": "grammar",  "reading": "reading",  "grammar": "grammar",  "speaking": "speaking"  }
 }
};
