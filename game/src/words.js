// The word list: plain everyday words, each with the category clue the player sees while
// the word melts. Bands are by length, so longer words arrive as the levels rise.
export const WORD_BANDS = [
  {
    min: 4,
    max: 5,
    words: [
      ['LION', 'ANIMAL'], ['BEAR', 'ANIMAL'], ['WOLF', 'ANIMAL'], ['FROG', 'ANIMAL'],
      ['DUCK', 'ANIMAL'], ['BIRD', 'ANIMAL'], ['CRAB', 'OCEAN'], ['FISH', 'OCEAN'],
      ['STAR', 'SPACE'], ['MOON', 'SPACE'], ['RAIN', 'WEATHER'], ['SNOW', 'WEATHER'],
      ['WIND', 'WEATHER'], ['FIRE', 'NATURE'], ['TREE', 'NATURE'], ['LEAF', 'NATURE'],
      ['ROCK', 'NATURE'], ['SAND', 'NATURE'], ['CAKE', 'FOOD'], ['SOUP', 'FOOD'],
      ['RICE', 'FOOD'], ['CORN', 'FOOD'], ['BEAN', 'FOOD'], ['MILK', 'FOOD'],
      ['SONG', 'MUSIC'], ['DRUM', 'MUSIC'], ['BOOK', 'SCHOOL'], ['DESK', 'HOME'],
      ['LAMP', 'HOME'], ['DOOR', 'HOME'], ['ROAD', 'TRAVEL'], ['SHIP', 'OCEAN'],
      ['BOAT', 'OCEAN'], ['COAT', 'HOME'], ['TIGER', 'ANIMAL'], ['EAGLE', 'ANIMAL'],
      ['SHARK', 'OCEAN'], ['WHALE', 'OCEAN'], ['SNAKE', 'ANIMAL'], ['HORSE', 'ANIMAL'],
      ['MOUSE', 'ANIMAL'], ['APPLE', 'FOOD'], ['BREAD', 'FOOD'], ['PIZZA', 'FOOD'],
      ['PASTA', 'FOOD'], ['HONEY', 'FOOD'], ['LEMON', 'FOOD'], ['GRAPE', 'FOOD'],
      ['MANGO', 'FOOD'], ['PIANO', 'MUSIC'], ['FLUTE', 'MUSIC'], ['OCEAN', 'NATURE'],
      ['RIVER', 'NATURE'], ['BEACH', 'NATURE'], ['CLOUD', 'WEATHER'], ['STORM', 'WEATHER'],
      ['COMET', 'SPACE'], ['TRAIN', 'TRAVEL'], ['PLANE', 'TRAVEL'],
    ],
  },
  {
    min: 6,
    max: 6,
    words: [
      ['MONKEY', 'ANIMAL'], ['RABBIT', 'ANIMAL'], ['TURTLE', 'ANIMAL'], ['COFFEE', 'FOOD'],
      ['BANANA', 'FOOD'], ['ORANGE', 'FOOD'], ['POTATO', 'FOOD'], ['TOMATO', 'FOOD'],
      ['CARROT', 'FOOD'], ['CHEESE', 'FOOD'], ['GUITAR', 'MUSIC'], ['VIOLIN', 'MUSIC'],
      ['MELODY', 'MUSIC'], ['PLANET', 'SPACE'], ['SATURN', 'SPACE'], ['CASTLE', 'PLACE'],
      ['BRIDGE', 'PLACE'], ['GARDEN', 'NATURE'], ['MARKET', 'PLACE'], ['SCHOOL', 'PLACE'],
      ['PENCIL', 'SCHOOL'], ['JAGUAR', 'ANIMAL'], ['COUGAR', 'ANIMAL'], ['FALCON', 'ANIMAL'],
      ['DANCER', 'PEOPLE'], ['SINGER', 'PEOPLE'], ['DOCTOR', 'PEOPLE'], ['TEACHER', 'PEOPLE'],
      ['FARMER', 'PEOPLE'], ['PILOT', 'PEOPLE'], ['WINTER', 'WEATHER'], ['SUMMER', 'WEATHER'],
      ['SPRING', 'WEATHER'], ['AUTUMN', 'WEATHER'], ['JUNGLE', 'NATURE'], ['ISLAND', 'NATURE'],
      ['VALLEY', 'NATURE'], ['DESERT', 'NATURE'], ['FOREST', 'NATURE'],
    ],
  },
  {
    min: 7,
    max: 7,
    words: [
      ['GIRAFFE', 'ANIMAL'], ['PENGUIN', 'ANIMAL'], ['DOLPHIN', 'ANIMAL'], ['OCTOPUS', 'OCEAN'],
      ['PANCAKE', 'FOOD'], ['POPCORN', 'FOOD'], ['CUPCAKE', 'FOOD'],
      ['JUPITER', 'SPACE'], ['NEPTUNE', 'SPACE'], ['VOLCANO', 'NATURE'], ['THUNDER', 'WEATHER'],
      ['RAINBOW', 'WEATHER'], ['LIBRARY', 'PLACE'], ['BALLOON', 'TOY'], ['DIAMOND', 'THING'],
      ['EMERALD', 'THING'], ['HARMONY', 'MUSIC'], ['MYSTERY', 'THING'], ['LADYBUG', 'ANIMAL'],
      ['SEAWEED', 'OCEAN'], ['LEOPARD', 'ANIMAL'],
      ['CHEETAH', 'ANIMAL'], ['BUFFALO', 'ANIMAL'], ['PELICAN', 'ANIMAL'], ['SPARROW', 'ANIMAL'],
      ['CARTOON', 'FUN'], ['DRAGON', 'ANIMAL'],
    ],
  },
  {
    min: 8,
    max: 8,
    words: [
      ['ELEPHANT', 'ANIMAL'], ['SANDWICH', 'FOOD'], ['MOUNTAIN', 'NATURE'], ['TROMBONE', 'MUSIC'],
      ['KEYBOARD', 'MUSIC'], ['NOTEBOOK', 'SCHOOL'], ['BACKPACK', 'SCHOOL'], ['SUNSHINE', 'WEATHER'],
      ['STARFISH', 'OCEAN'], ['SEAHORSE', 'OCEAN'], ['BIRTHDAY', 'FUN'], ['TREASURE', 'THING'],
      ['KANGAROO', 'ANIMAL'], ['PLAYGROUND', 'PLACE'],
    ],
  },
  {
    min: 9,
    max: 11,
    words: [
      ['CROCODILE', 'ANIMAL'], ['ALLIGATOR', 'ANIMAL'], ['BUTTERFLY', 'ANIMAL'], ['CHOCOLATE', 'FOOD'],
      ['PINEAPPLE', 'FOOD'], ['WATERFALL', 'NATURE'], ['HURRICANE', 'WEATHER'], ['SAXOPHONE', 'MUSIC'],
      ['MOONLIGHT', 'NATURE'], ['JELLYFISH', 'OCEAN'], ['FIREWORKS', 'FUN'], ['ADVENTURE', 'FUN'],
      ['STRAWBERRY', 'FOOD'], ['SPAGHETTI', 'FOOD'], ['CHAMELEON', 'ANIMAL'], ['PORCUPINE', 'ANIMAL'],
      ['DRAGONFLY', 'ANIMAL'], ['BLACKBERRY', 'FOOD'], ['BLUEBERRY', 'FOOD'], ['RASPBERRY', 'FOOD'],
      ['SNOWFLAKE', 'WEATHER'], ['TELESCOPE', 'SPACE'], ['MICROPHONE', 'MUSIC'], ['BASKETBALL', 'SPORT'],
      ['VOLLEYBALL', 'SPORT'], ['CHEESECAKE', 'FOOD'], ['SKATEBOARD', 'SPORT'], ['HELICOPTER', 'TRAVEL'],
['GRASSHOPPER', 'ANIMAL'], ['THUNDERBOLT', 'WEATHER'],
    ],
  },
];

/** The band for a level: level 1 plays 4-5 letter words, then the words grow. */
export function bandForLevel(level) {
  if (level <= 1) return WORD_BANDS[0];
  if (level === 2) return WORD_BANDS[1];
  if (level === 3) return WORD_BANDS[2];
  if (level === 4) return WORD_BANDS[3];
  return WORD_BANDS[4];
}
