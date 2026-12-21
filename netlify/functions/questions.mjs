// Server-side only: answers never reach the phones until reveal.
export const TIME_LIMIT = 20; // seconds per question

export const QUESTIONS = [
  // --- Warm-up ---
  { text: "What colour is Santa Claus's suit?", options: ["Blue", "Red", "Green", "Yellow"], answer: 1,
    fact: "Santa's red suit was popularised in the 1930s by Coca-Cola adverts." },
  { text: "What do you pull with another person at the Christmas table to get a paper hat and a terrible joke?", options: ["A cracker", "A wishbone", "A bauble", "A stocking"], answer: 0,
    fact: "Christmas crackers were invented by London sweet-maker Tom Smith in the 1840s." },
  { text: "Which date is Boxing Day?", options: ["24 December", "25 December", "26 December", "27 December"], answer: 2,
    fact: "Boxing Day is 26 December, the day after Christmas." },
  { text: "In the song, what did my true love give to me on the first day of Christmas?", options: ["Five gold rings", "Two turtle doves", "A partridge in a pear tree", "Three French hens"], answer: 2,
    fact: "Five gold rings don't arrive until day five." },
  { text: "Which saint is the real-life inspiration for Santa Claus?", options: ["St George", "St Nicholas", "St Andrew", "St Patrick"], answer: 1,
    fact: "St Nicholas was a 4th-century bishop known for secret gift-giving." },

  // --- Getting warmer ---
  { text: "Who plays Buddy in the film Elf?", options: ["Jim Carrey", "Adam Sandler", "Will Ferrell", "Steve Carell"], answer: 2,
    fact: "Elf came out in 2003, directed by Jon Favreau." },
  { text: "In A Christmas Carol, what is the surname of Scrooge's clerk, Bob, whose son is Tiny Tim?", options: ["Marley", "Fezziwig", "Cratchit", "Fagin"], answer: 2,
    fact: "Bob Cratchit earned just 15 shillings a week." },
  { text: "Which band had the 1973 UK Christmas Number One with 'Merry Xmas Everybody'?", options: ["Wizzard", "Slade", "The Sweet", "Mud"], answer: 1,
    fact: "Slade's song was a huge hit, but Wizzard's 'I Wish It Could Be Christmas Everyday' came out the same year and peaked at No.4." },
  { text: "In which year was the first commercial Christmas card produced?", options: ["1743", "1843", "1893", "1923"], answer: 1,
    fact: "Sir Henry Cole commissioned the first one in 1843, and it sold for a shilling." },
  { text: "Which prince popularised the Christmas tree in Britain in the 1840s?", options: ["Prince Philip", "Prince Albert", "Prince George", "Prince Edward"], answer: 1,
    fact: "A famous 1848 engraving of Queen Victoria and Albert with their tree started the craze." },

  // --- Tricky ---
  { text: "Who composed the ballet The Nutcracker?", options: ["Prokofiev", "Stravinsky", "Rachmaninoff", "Tchaikovsky"], answer: 3,
    fact: "It premiered in St Petersburg in 1892." },
  { text: "Which song is the best-selling Christmas single worldwide of all time?", options: ["Last Christmas", "White Christmas", "All I Want for Christmas Is You", "Jingle Bells"], answer: 1,
    fact: "Bing Crosby's 'White Christmas' (1942) is widely cited as the best-selling single ever." },
  { text: "In what year did the English Parliament ban Christmas celebrations?", options: ["1547", "1647", "1747", "1847"], answer: 1,
    fact: "The Puritans banned it in 1647 as too rowdy. It was restored with the monarchy in 1660." },

  // --- Brain-melters ---
  { text: "In total, how many ghosts visit Scrooge in A Christmas Carol?", options: ["Three", "Four", "Five", "Two"], answer: 1,
    fact: "Marley's ghost plus the Ghosts of Christmas Past, Present and Yet to Come." },
  { text: "DOUBLE POINTS: how many gifts are given in total across all 12 days of Christmas?", options: ["78", "144", "364", "12"], answer: 2,
    fact: "The sum of the triangular numbers 1 to 12 is 364. That's one gift for every day of the year bar one.", mult: 2 },
];
