/* =========================================================
   js/physicist-stories-i18n.js — Bản dịch đa ngôn ngữ cho Giai thoại Vật lý
   Hỗ trợ: en_US, de_DE, ru_RU (vi_VN dùng dữ liệu gốc trong physicist-stories-data.js)
   Lưu ý: Cung cấp bản dịch đầy đủ cho tiêu đề, mô tả mở đầu, thời kỳ, lĩnh vực,
   thời gian đọc, bài học đúc kết, tiêu đề từng phần, trích dẫn & hộp ghi chú.
   ========================================================= */
window.PHYSICIST_STORIES_I18N = {
  en_US: {
    'archimedes-eureka': {
      title: 'The Golden Crown and the Shout That Echoed Through Syracuse',
      eraLabel: 'Ancient · ~287–212 BCE',
      readTime: '7 min read',
      branch: 'Hydrostatics · Buoyancy & Mechanics',
      lead: 'King Hiero II suspected his goldsmith had secretly replaced part of the gold in a sacred crown with silver. He asked Archimedes to prove it—without melting or damaging the crown.',
      takeaway: 'Buoyancy is not just a number in a textbook. It is a way to "weigh" an object with water when you cannot cut it open to look inside.',
      sections: [
        { heading: '1. An Impossible Task Without a Saw' },
        { heading: '2. The Quiet Moment Inside the Bathhouse' },
        {
          heading: '3. Did He Really Run Naked Through the Streets?',
          quote: {
            text: 'Eureka! Eureka!',
            cite: 'Attested in Vitruvius’ De Architectura (1st century BCE)'
          }
        },
        {
          heading: '4. From a Royal Crown to Floating Ships',
          note: {
            title: 'Physics connection',
            body: 'Archimedes’ principle states that the upward buoyant force equals the weight of the displaced fluid: F_A = d · V = ρ · g · V.'
          }
        }
      ]
    },
    'galileo-telescope': {
      title: 'Four Tiny Dots That Changed Our Place in the Universe',
      eraLabel: 'Renaissance · 1564–1642',
      readTime: '7 min read',
      branch: 'Optics · Astronomy & Kinematics',
      lead: 'When Galileo turned a spyglass he had improved toward the winter sky of 1610, he did not just see brighter stars. He saw four moons circling Jupiter—quietly breaking a model that had stood for 1,400 years.',
      takeaway: 'Good instruments do more than measure more accurately. They let us notice things everyone assumed were impossible.',
      sections: [
        { heading: '1. A Toy Turned Into a Scientific Instrument' },
        { heading: '2. The Night the Sky Stopped Being Perfect' },
        {
          heading: '3. A Quiet Argument With a Thousand Years of Habit',
          quote: {
            text: 'The book of nature is written in the language of mathematics.',
            cite: 'Galileo Galilei, The Assayer (1623)'
          }
        },
        {
          heading: '4. Falling Bodies and the Courage to Measure',
          note: {
            title: 'Physics connection',
            body: 'Simple telescopes refract light through objective and eyepiece lenses to enlarge the apparent angle of distant worlds.'
          }
        }
      ]
    },
    'newton-apple': {
      title: 'The Plague Year, the Falling Apple, and One Law for Both Earth and Sky',
      eraLabel: 'Classical · 1642–1727',
      readTime: '8 min read',
      branch: 'Mechanics · Universal Gravitation',
      lead: 'Between 1665 and 1666, Cambridge closed because of the Great Plague. A quiet 23-year-old student returned to his family farm in Woolsthorpe—and changed physics forever without a single laboratory.',
      takeaway: 'Great breakthroughs rarely come from memorizing answers. They happen when you ask why two completely different events might be the exact same rule.',
      sections: [
        { heading: '1. A Quiet Exile in Lincolnshire' },
        { heading: '2. Did the Apple Really Hit His Head?' },
        {
          heading: '3. Asking Whether the Moon Is Also Falling',
          quote: {
            text: 'If I have seen further, it is by standing on the shoulders of giants.',
            cite: 'Isaac Newton, letter to Robert Hooke (1675)'
          }
        },
        {
          heading: '4. Twenty Years in a Drawer',
          note: {
            title: 'Physics connection',
            body: 'Universal gravitation F = G·m₁·m₂ / r² explains both an apple falling on Earth and planets orbiting the Sun.'
          }
        }
      ]
    },
    'faraday-bookbinder': {
      title: 'The Bookbinder’s Apprentice Who Taught Magnetism to Make Electricity',
      eraLabel: 'Classical · 1791–1867',
      readTime: '8 min read',
      branch: 'Electromagnetism · Induction',
      lead: 'Michael Faraday left school at thirteen and never learned calculus. Yet by reading the books he was paid to bind—and asking patient questions with copper wire and magnets—he discovered the principle behind modern power.',
      takeaway: 'Lack of formal credentials does not stop a sharp mind that insists on testing ideas directly with its own hands.',
      sections: [
        { heading: '1. A University Inside a Bookshop' },
        { heading: '2. Ten Years of Waiting for a Needle to Move' },
        {
          heading: '3. Seeing Invisible Lines in Space',
          quote: {
            text: 'Nothing is too wonderful to be true, if it be consistent with the laws of nature.',
            cite: 'Michael Faraday, laboratory notebook (1849)'
          }
        },
        {
          heading: '4. What Use Is a Newborn Baby?',
          note: {
            title: 'Physics connection',
            body: 'Faraday’s law states that induced EMF is proportional to the rate of change of magnetic flux: e = -dΦ/dt.'
          }
        }
      ]
    },
    'einstein-bern-patent': {
      title: 'The Patent Clerk Who Redrew Space, Time, and Light in One Year',
      eraLabel: 'Modern · 1879–1955',
      readTime: '8 min read',
      branch: 'Relativity · Quantum & Photoelectric Effect',
      lead: 'In 1905, Albert Einstein was not a university professor. He was a third-class clerk at the Bern Patent Office—who, during his spare hours, published four papers that reshaped twentieth-century physics.',
      takeaway: 'Sometimes stepping away from the academic treadmill gives the mind room to chase a single simple question all the way to the bottom.',
      sections: [
        { heading: '1. Rejections, Tutoring, and a Quiet Desk in Bern' },
        { heading: '2. Catching a Beam of Light' },
        {
          heading: '3. Four Papers in a Single "Miracle Year"',
          quote: {
            text: 'Imagination is more important than knowledge. Knowledge is limited. Imagination encircles the world.',
            cite: 'Albert Einstein (1929)'
          }
        },
        {
          heading: '4. Time Is Not a River Flowing at One Speed',
          note: {
            title: 'Physics connection',
            body: 'In special relativity, the speed of light c is invariant for all inertial observers, linking energy and mass via E = mc².'
          }
        }
      ]
    },
    'marie-curie-shed': {
      title: 'A Leaky Shed, Tons of Ore, and a Glow in the Dark',
      eraLabel: 'Modern · 1867–1934',
      readTime: '8 min read',
      branch: 'Nuclear Physics · Radioactivity',
      lead: 'Inside an unheated wooden shed with a leaking roof, Marie and Pierre Curie stirred boiling cauldrons of uranium ore with an iron rod—chasing a tiny fraction of a new element no one had ever isolated.',
      takeaway: 'Persistence is quiet, unglamorous work done day after day until nature finally gives up a number that cannot be ignored.',
      sections: [
        { heading: '1. Studying by Candlelight in Paris' },
        { heading: '2. Chasing an Unseen Signal in Pitchblende' },
        {
          heading: '3. The Faint Blue Glow on the Shelves',
          quote: {
            text: 'Nothing in life is to be feared, it is only to be understood.',
            cite: 'Marie Curie'
          }
        },
        {
          heading: '4. Two Nobel Prizes and a Heavy Price',
          note: {
            title: 'Physics connection',
            body: 'Radioactive decay transforms unstable nuclei randomly according to N(t) = N₀ · 2^(-t/T), releasing α, β, or γ radiation.'
          }
        }
      ]
    },
    'bohr-einstein-solvay': {
      title: 'When Two Giants Argued Over Whether God Plays Dice',
      eraLabel: 'Quantum · 1927',
      readTime: '7 min read',
      branch: 'Quantum Mechanics · Interpretation',
      lead: 'At the 1927 Solvay Conference in Brussels, Einstein kept inventing clever thought experiments over breakfast to challenge quantum mechanics. By dinner each night, Niels Bohr had quietly found the flaw.',
      takeaway: 'Scientific rivalry at its best does not tear ideas down—it stress-tests them until both sides see nature more clearly.',
      sections: [
        { heading: '1. Breakfast Challenges in Brussels' },
        { heading: '2. The Double-Slit and the Photon Box' },
        {
          heading: '3. "Stop Telling God What to Do"',
          quote: {
            text: 'God does not play dice with the universe.',
            cite: 'Albert Einstein (in debate with Niels Bohr)'
          }
        },
        {
          heading: '4. An Unfinished Argument That Still Shapes Quantum Tech',
          note: {
            title: 'Physics connection',
            body: 'The Heisenberg uncertainty principle and wave–particle duality mean quantum states are described by probabilities, not classical paths.'
          }
        }
      ]
    },
    'feynman-plate': {
      title: 'A Wobbling Cafeteria Plate and the Joy of Playing With Physics',
      eraLabel: 'Quantum · 1918–1988',
      readTime: '6 min read',
      branch: 'Quantum Electrodynamics · Mechanics',
      lead: 'Burned out after the war, Richard Feynman decided to stop doing "important" physics and only work on things that were fun. One day in the Cornell cafeteria, someone tossed a red-rimmed plate into the air.',
      takeaway: 'Curiosity does not need a grand purpose to start. Following a small, playful puzzle can reopen the door to your best work.',
      sections: [
        { heading: '1. Losing the Spark After Los Alamos' },
        { heading: '2. A Spinning Plate With a Two-to-One Ratio' },
        {
          heading: '3. Following a Toy Problem Back to Nobel Physics',
          quote: {
            text: 'It had no importance whatsoever. I did it just for the fun of it.',
            cite: 'Richard Feynman, Surely You’re Joking, Mr. Feynman!'
          }
        }
      ]
    },
    'maxwell-saturn': {
      title: 'The Quiet Poet Who Proved Light Is a Dance of Electricity and Magnetism',
      eraLabel: 'Classical · 1831–1879',
      readTime: '7 min read',
      branch: 'Electromagnetism · Waves & Optics',
      lead: 'Long before anyone built a radio, James Clerk Maxwell turned Faraday’s hand-drawn field lines into four compact equations—and watched the speed of light drop straight out of pure electricity and magnetism.',
      takeaway: 'Unifying two seemingly separate theories does not just tidy up a chalkboard; it reveals a whole hidden spectrum of reality.',
      sections: [
        { heading: '1. Solving the Mystery of Saturn’s Rings' },
        { heading: '2. Turning Pictures Into Equations' },
        {
          heading: '3. A Number That Matched the Speed of Light',
          quote: {
            text: 'We can scarcely avoid the inference that light consists in the transverse undulations of the same medium which is the cause of electric and magnetic phenomena.',
            cite: 'James Clerk Maxwell (1865)'
          }
        },
        {
          heading: '4. Waves That Carry the Modern World',
          note: {
            title: 'Physics connection',
            body: 'Maxwell predicted electromagnetic waves propagate at c = 1 / √(ε₀·μ₀) ≈ 3×10⁸ m/s, uniting optics with electromagnetism.'
          }
        }
      ]
    }
  },

  de_DE: {
    'archimedes-eureka': {
      title: 'Die goldene Krone und der Ruf, der durch Syrakus hallte',
      eraLabel: 'Antike · ca. 287–212 v. Chr.',
      readTime: '7 Min. Lesezeit',
      branch: 'Hydrostatik · Auftrieb & Mechanik',
      lead: 'König Hieron II. vermutete, dass sein Goldschmied einen Teil des Goldes einer heiligen Krone heimlich durch Silber ersetzt hatte. Archimedes sollte es beweisen – ohne die Krone zu beschädigen.',
      takeaway: 'Auftrieb ist nicht nur eine Formel im Lehrbuch, sondern ein Weg, Körper mit Wasser zu „wiegen“, ohne sie aufzuschneiden.',
      sections: [
        { heading: '1. Eine unmögliche Aufgabe ohne Säge' },
        { heading: '2. Der ruhige Augenblick im Badehaus' },
        {
          heading: '3. Rannte er wirklich nackt durch die Straßen?',
          quote: {
            text: 'Heureka! Heureka!',
            cite: 'Überliefert bei Vitruv, De Architectura (1. Jh. v. Chr.)'
          }
        },
        {
          heading: '4. Von der Königskrone zum schwimmenden Schiff',
          note: {
            title: 'Physikalischer Bezug',
            body: 'Das Archimedische Prinzip besagt: Die Auftriebskraft entspricht der Gewichtskraft der verdrängten Flüssigkeit: F_A = ρ · g · V.'
          }
        }
      ]
    },
    'galileo-telescope': {
      title: 'Vier winzige Punkte, die unseren Platz im Universum veränderten',
      eraLabel: 'Renaissance · 1564–1642',
      readTime: '7 Min. Lesezeit',
      branch: 'Optik · Astronomie & Kinematik',
      lead: 'Als Galileo 1610 sein verbessertes Fernrohr auf den Winterhimmel richtete, entdeckte er vier Monde, die um Jupiter kreisten – und erschütterte ein Weltbild, das 1.400 Jahre Bestand hatte.',
      takeaway: 'Gute Messgeräte messen nicht nur genauer. Sie lassen uns Dinge sehen, die alle für unmöglich hielten.',
      sections: [
        { heading: '1. Ein Spielzeug wird zum Forschungsinstrument' },
        { heading: '2. Die Nacht, in der der Himmel nicht mehr makellos war' },
        {
          heading: '3. Ein leiser Streit mit tausend Jahren Gewohnheit',
          quote: {
            text: 'Das Buch der Natur ist in der Sprache der Mathematik geschrieben.',
            cite: 'Galileo Galilei, Il Saggiatore (1623)'
          }
        },
        {
          heading: '4. Fallende Körper und der Mut zu messen',
          note: {
            title: 'Physikalischer Bezug',
            body: 'Einfache Fernrohre brechen Licht durch Objektiv und Okular, um den Sehwinkel ferner Himmelskörper zu vergrößern.'
          }
        }
      ]
    },
    'newton-apple': {
      title: 'Das Pestjahr, der fallende Apfel und ein Gesetz für Erde und Himmel',
      eraLabel: 'Klassik · 1642–1727',
      readTime: '8 Min. Lesezeit',
      branch: 'Mechanik · Gravitation',
      lead: '1665–1666 schloss Cambridge wegen der Pest. Ein ruhiger 23-jähriger Student zog sich auf den Bauernhof seiner Familie zurück – und veränderte die Physik ohne jedes Labor.',
      takeaway: 'Große Durchbrüche entstehen selten durch Auswendiglernen, sondern durch die Frage, ob zwei verschiedene Dinge demselben Gesetz folgen.',
      sections: [
        { heading: '1. Ein stilles Exil in Lincolnshire' },
        { heading: '2. Fiel ihm der Apfel wirklich auf den Kopf?' },
        {
          heading: '3. Die Frage, ob auch der Mond fällt',
          quote: {
            text: 'Wenn ich weiter gesehen habe, dann weil ich auf den Schultern von Riesen stand.',
            cite: 'Isaac Newton, Brief an Robert Hooke (1675)'
          }
        },
        {
          heading: '4. Zwanzig Jahre in der Schublade',
          note: {
            title: 'Physikalischer Bezug',
            body: 'Das Gravitationsgesetz F = G·m₁·m₂ / r² beschreibt sowohl den Fall eines Apfels als auch die Bahnen der Planeten.'
          }
        }
      ]
    },
    'faraday-bookbinder': {
      title: 'Der Buchbinderlehrling, der dem Magnetismus Strom entlockte',
      eraLabel: 'Klassik · 1791–1867',
      readTime: '8 Min. Lesezeit',
      branch: 'Elektromagnetismus · Induktion',
      lead: 'Michael Faraday verließ die Schule mit 13 Jahren und beherrschte keine höhere Mathematik. Doch mit Kupferdraht, Magneten und unerschöpflicher Neugier entdeckte er das Prinzip moderner Generatoren.',
      takeaway: 'Fehlende formale Titel halten einen wachen Geist nicht davon ab, Ideen geduldig mit den eigenen Händen zu prüfen.',
      sections: [
        { heading: '1. Eine Universität im Buchladen' },
        { heading: '2. Zehn Jahre Warten auf ein Zucken der Nadel' },
        {
          heading: '3. Unsichtbare Feldlinien im Raum sehen',
          quote: {
            text: 'Nichts ist zu wunderbar, um wahr zu sein, wenn es mit den Gesetzen der Natur übereinstimmt.',
            cite: 'Michael Faraday, Laborbuch (1849)'
          }
        },
        {
          heading: '4. Wozu nützt ein Neugeborenes?',
          note: {
            title: 'Physikalischer Bezug',
            body: 'Das Induktionsgesetz beschreibt die induzierte Spannung über die Änderung des magnetischen Flusses: e = -dΦ/dt.'
          }
        }
      ]
    },
    'einstein-bern-patent': {
      title: 'Der Patentbeamte, der Raum, Zeit und Licht in einem Jahr neu zeichnete',
      eraLabel: 'Moderne · 1879–1955',
      readTime: '8 Min. Lesezeit',
      branch: 'Relativität · Quanten & Photoeffekt',
      lead: '1905 war Albert Einstein kein Professor, sondern Prüfer im Berner Patentamt – und veröffentlichte in seiner Freizeit vier Arbeiten, die die Physik des 20. Jahrhunderts prägten.',
      takeaway: 'Manchmal schenkt Abstand vom akademischen Alltag die Ruhe, einer einzigen einfachen Frage bis auf den Grund zu folgen.',
      sections: [
        { heading: '1. Absagen, Nachhilfe und ein ruhiger Schreibtisch in Bern' },
        { heading: '2. Einem Lichtstrahl hinterherjagen' },
        {
          heading: '3. Vier Arbeiten in einem „Wunderjahr“',
          quote: {
            text: 'Phantasie ist wichtiger als Wissen, denn Wissen ist begrenzt.',
            cite: 'Albert Einstein (1929)'
          }
        },
        {
          heading: '4. Zeit fließt nicht für alle gleich schnell',
          note: {
            title: 'Physikalischer Bezug',
            body: 'In der speziellen Relativitätstheorie ist die Lichtgeschwindigkeit c invariant, und Energie und Masse verknüpft E = mc².'
          }
        }
      ]
    },
    'marie-curie-shed': {
      title: 'Ein undichter Schuppen, Tonnen von Erz und ein Leuchten im Dunkeln',
      eraLabel: 'Moderne · 1867–1934',
      readTime: '8 Min. Lesezeit',
      branch: 'Kernphysik · Radioaktivität',
      lead: 'In einem unbeheizten Holzschuppen rührten Marie und Pierre Curie tonnenweise Pechblende in Kesseln – auf der Suche nach einem winzigen Bruchteil eines neuen Elements.',
      takeaway: 'Beharrlichkeit ist stille, unspektakuläre Arbeit Tag für Tag, bis die Natur schließlich eine unübersehbare Antwort gibt.',
      sections: [
        { heading: '1. Studieren bei Kerzenlicht in Paris' },
        { heading: '2. Ein unsichtbares Signal in Pechblende' },
        {
          heading: '3. Das schwache blaue Leuchten auf den Regalen',
          quote: {
            text: 'Man braucht nichts im Leben zu fürchten, man muss nur alles verstehen.',
            cite: 'Marie Curie'
          }
        },
        {
          heading: '4. Zwei Nobelpreise und ein hoher Preis',
          note: {
            title: 'Physikalischer Bezug',
            body: 'Radioaktiver Zerfall folgt dem Exponentialgesetz N(t) = N₀ · 2^(-t/T) unter Aussendung von α-, β- oder γ-Strahlung.'
          }
        }
      ]
    },
    'bohr-einstein-solvay': {
      title: 'Als zwei Giganten stritten, ob Gott würfelt',
      eraLabel: 'Quanten · 1927',
      readTime: '7 Min. Lesezeit',
      branch: 'Quantenmechanik · Deutung',
      lead: 'Auf der Solvay-Konferenz 1927 in Brüssel erfand Einstein beim Frühstück immer neue Gedankenexperimente gegen die Quantenmechanik – bis Bohr am Abend die Lücke fand.',
      takeaway: 'Guter wissenschaftlicher Streit zerstört keine Ideen, sondern prüft sie, bis beide Seiten die Natur klarer sehen.',
      sections: [
        { heading: '1. Frühstücks-Herausforderungen in Brüssel' },
        { heading: '2. Doppelspalt und Photonenwaage' },
        {
          heading: '3. „Hör auf, Gott vorzuschreiben, was er zu tun hat“',
          quote: {
            text: 'Der Alte würfelt nicht.',
            cite: 'Albert Einstein (im Streitgespräch mit Niels Bohr)'
          }
        },
        {
          heading: '4. Eine Debatte, die bis heute wirkt',
          note: {
            title: 'Physikalischer Bezug',
            body: 'Unschärferelation und Welle-Teilchen-Dualismus bedeuten, dass Quantenzustände durch Wahrscheinlichkeiten beschrieben werden.'
          }
        }
      ]
    },
    'feynman-plate': {
      title: 'Ein taumelnder Mensateller und die Freude am Spielen mit Physik',
      eraLabel: 'Quanten · 1918–1988',
      readTime: '6 Min. Lesezeit',
      branch: 'Quantenelektrodynamik · Mechanik',
      lead: 'Ausgebrannt nach dem Krieg beschloss Richard Feynman, nur noch Dinge aus Spaß zu untersuchen. In der Mensa von Cornell flog plötzlich ein rot geränderter Teller durch die Luft.',
      takeaway: 'Neugier braucht keinen großen Zweck. Ein spielerisches Rätsel kann den Weg zur besten Arbeit wieder öffnen.',
      sections: [
        { heading: '1. Die verlorene Freude nach Los Alamos' },
        { heading: '2. Ein rotierender Teller im Verhältnis zwei zu eins' },
        {
          heading: '3. Vom Spielzeugproblem zurück zur Nobelpreis-Physik',
          quote: {
            text: 'Es hatte überhaupt keine Bedeutung. Ich tat es einfach aus Spaß.',
            cite: 'Richard Feynman'
          }
        }
      ]
    },
    'maxwell-saturn': {
      title: 'Der stille Dichter, der zeigte, dass Licht ein Tanz aus Strom und Magnetismus ist',
      eraLabel: 'Klassik · 1831–1879',
      readTime: '7 Min. Lesezeit',
      branch: 'Elektromagnetismus · Wellen & Optik',
      lead: 'Lange vor dem ersten Radio goss James Clerk Maxwell Faradays Feldlinien in vier Gleichungen – und plötzlich tauchte die Lichtgeschwindigkeit aus Strom und Magnetismus auf.',
      takeaway: 'Zwei getrennte Theorien zu vereinen macht die Tafel nicht nur sauberer, sondern enthüllt ein verborgenes Spektrum der Wirklichkeit.',
      sections: [
        { heading: '1. Das Rätsel der Saturnringe' },
        { heading: '2. Aus Bildern werden Gleichungen' },
        {
          heading: '3. Eine Zahl, die der Lichtgeschwindigkeit entsprach',
          quote: {
            text: 'Wir können kaum vermeiden zu schließen, dass Licht aus Transversalwellen desselben Mediums besteht wie elektrische und magnetische Erscheinungen.',
            cite: 'James Clerk Maxwell (1865)'
          }
        },
        {
          heading: '4. Wellen, die die moderne Welt tragen',
          note: {
            title: 'Physikalischer Bezug',
            body: 'Maxwell sagte elektromagnetische Wellen mit c = 1 / √(ε₀·μ₀) ≈ 3×10⁸ m/s voraus und vereinte Optik und Elektromagnetismus.'
          }
        }
      ]
    }
  },

  ru_RU: {
    'archimedes-eureka': {
      title: 'Золотая корона и крик, разнёсшийся над Сиракузами',
      eraLabel: 'Античность · ок. 287–212 до н. э.',
      readTime: '7 мин чтения',
      branch: 'Гидростатика · Выталкивающая сила',
      lead: 'Царь Гиерон II заподозрил, что ювелир заменил часть золота священной короны серебром. Он попросил Архимеда доказать это, не распиливая и не повреждая корону.',
      takeaway: 'Выталкивающая сила — это не просто формула из учебника, а способ «взвесить» тело в воде, не вскрывая его.',
      sections: [
        { heading: '1. Невозможная задача без пилы' },
        { heading: '2. Тихий миг в купальне' },
        {
          heading: '3. Правда ли он бежал по улицам без одежды?',
          quote: {
            text: 'Эврика! Эврика!',
            cite: 'По свидетельству Витрувия, De Architectura (I в. до н. э.)'
          }
        },
        {
          heading: '4. От царской короны к плавающим кораблям',
          note: {
            title: 'Связь с физикой',
            body: 'Закон Архимеда: выталкивающая сила равна весу вытесненной жидкости: F_A = ρ · g · V.'
          }
        }
      ]
    },
    'galileo-telescope': {
      title: 'Четыре крошечные точки, изменившие наше место во Вселенной',
      eraLabel: 'Возрождение · 1564–1642',
      readTime: '7 мин чтения',
      branch: 'Оптика · Астрономия и кинематика',
      lead: 'Направив усовершенствованную зрительную трубу на зимнее небо 1610 года, Галилей увидел четыре луны Юпитера — и поколебал модель мира, простоявшую 1400 лет.',
      takeaway: 'Хорошие приборы не просто измеряют точнее — они позволяют заметить то, что все считали невозможным.',
      sections: [
        { heading: '1. Игрушка, ставшая научным прибором' },
        { heading: '2. Ночь, когда небо перестало быть идеальным' },
        {
          heading: '3. Тихий спор с тысячелетней привычкой',
          quote: {
            text: 'Книга природы написана языком математики.',
            cite: 'Галилео Галилей, Пробирщик (1623)'
          }
        },
        {
          heading: '4. Падающие тела и смелость измерять',
          note: {
            title: 'Связь с физикой',
            body: 'Простые телескопы преломляют свет в объективе и окуляре, увеличивая угловой размер далёких объектов.'
          }
        }
      ]
    },
    'newton-apple': {
      title: 'Год чумы, упавшее яблоко и один закон для Земли и неба',
      eraLabel: 'Классика · 1642–1727',
      readTime: '8 мин чтения',
      branch: 'Механика · Всемирное тяготение',
      lead: 'В 1665–1666 годах Кембридж закрылся из-за чумы. Тихий 23-летний студент уехал на семейную ферму — и изменил физику без единой лаборатории.',
      takeaway: 'Великие открытия рождаются не из зубрёжки, а из вопроса, не подчиняются ли два разных явления одному закону.',
      sections: [
        { heading: '1. Тихое уединение в Линкольншире' },
        { heading: '2. Правда ли яблоко упало ему на голову?' },
        {
          heading: '3. Вопрос о том, падает ли Луна',
          quote: {
            text: 'Если я видел дальше других, то потому, что стоял на плечах гигантов.',
            cite: 'Исаак Ньютон, письмо Роберту Гуку (1675)'
          }
        },
        {
          heading: '4. Двадцать лет в ящике стола',
          note: {
            title: 'Связь с физикой',
            body: 'Закон всемирного тяготения F = G·m₁·m₂ / r² объясняет и падение яблока, и орбиты планет.'
          }
        }
      ]
    },
    'faraday-bookbinder': {
      title: 'Подмастерье переплётчика, научивший магнетизм рождать ток',
      eraLabel: 'Классика · 1791–1867',
      readTime: '8 мин чтения',
      branch: 'Электромагнетизм · Индукция',
      lead: 'Майкл Фарадей бросил школу в тринадцать лет и не знал высшей математики. Но с помощью медной проволоки и магнитов он открыл принцип современной энергетики.',
      takeaway: 'Отсутствие диплома не останавливает пытливый ум, готовый терпеливо проверять идеи своими руками.',
      sections: [
        { heading: '1. Университет в переплётной лавке' },
        { heading: '2. Десять лет ожидания, пока дрогнет стрелка' },
        {
          heading: '3. Увидеть невидимые линии поля в пространстве',
          quote: {
            text: 'Ничто не является слишком чудесным, чтобы быть правдой, если оно согласуется с законами природы.',
            cite: 'Майкл Фарадей, лабораторный дневник (1849)'
          }
        },
        {
          heading: '4. Какая польза от новорождённого младенца?',
          note: {
            title: 'Связь с физикой',
            body: 'Закон Фарадея связывает ЭДС индукции со скоростью изменения магнитного потока: e = -dΦ/dt.'
          }
        }
      ]
    },
    'einstein-bern-patent': {
      title: 'Патентный клерк, за один год перерисовавший пространство, время и свет',
      eraLabel: 'Новое время · 1879–1955',
      readTime: '8 мин чтения',
      branch: 'Относительность · Кванты и фотоэффект',
      lead: 'В 1905 году Альберт Эйнштейн был не профессором, а служащим патентного бюро в Берне — и в свободное время опубликовал четыре статьи, изменившие физику XX века.',
      takeaway: 'Иногда шаг в сторону от академической суеты даёт уму пространство дойти до самой сути простого вопроса.',
      sections: [
        { heading: '1. Отказы, репетиторство и тихий стол в Берне' },
        { heading: '2. Догнать луч света' },
        {
          heading: '3. Четыре статьи «года чудес»',
          quote: {
            text: 'Воображение важнее знания. Знание ограничено, тогда как воображение охватывает весь мир.',
            cite: 'Альберт Эйнштейн (1929)'
          }
        },
        {
          heading: '4. Время течёт не для всех одинаково',
          note: {
            title: 'Связь с физикой',
            body: 'В СТО скорость света c инвариантна, а энергия и масса связаны формулой E = mc².'
          }
        }
      ]
    },
    'marie-curie-shed': {
      title: 'Протекающий сарай, тонны руды и свечение в темноте',
      eraLabel: 'Новое время · 1867–1934',
      readTime: '8 мин чтения',
      branch: 'Ядерная физика · Радиоактивность',
      lead: 'В неотапливаемом деревянном сарае Мария и Пьер Кюри перерабатывали тонны урановой руды в поисках крошечной доли нового элемента.',
      takeaway: 'Настойчивость — это тихий, неброский труд день за днём, пока природа наконец не отдаст неоспоримый результат.',
      sections: [
        { heading: '1. Учёба при свечах в Париже' },
        { heading: '2. Поиски невидимого сигнала в смоляной обманке' },
        {
          heading: '3. Слабое голубое свечение на полках',
          quote: {
            text: 'В жизни нечего бояться — нужно только понять.',
            cite: 'Мария Кюри'
          }
        },
        {
          heading: '4. Две Нобелевские премии и высокая цена',
          note: {
            title: 'Связь с физикой',
            body: 'Радиоактивный распад подчиняется закону N(t) = N₀ · 2^(-t/T) с испусканием α-, β- или γ-излучения.'
          }
        }
      ]
    },
    'bohr-einstein-solvay': {
      title: 'Когда два гиганта спорили, играет ли Бог в кости',
      eraLabel: 'Квантовая физика · 1927',
      readTime: '7 мин чтения',
      branch: 'Квантовая механика · Интерпретация',
      lead: 'На Сольвеевском конгрессе 1927 года в Брюсселе Эйнштейн за завтраком придумывал всё новые мысленные эксперименты против квантовой механики, а Бор к вечеру находил изъян.',
      takeaway: 'Настоящий научный спор не разрушает идеи, а проверяет их на прочность, помогая обеим сторонам яснее видеть природу.',
      sections: [
        { heading: '1. Задачи за завтраком в Брюсселе' },
        { heading: '2. Две щели и ящик с фотоном' },
        {
          heading: '3. «Перестань указывать Богу, что ему делать»',
          quote: {
            text: 'Бог не играет в кости со Вселенной.',
            cite: 'Альберт Эйнштейн (в споре с Нильсом Бором)'
          }
        },
        {
          heading: '4. Незаконченный спор, который жив до сих пор',
          note: {
            title: 'Связь с физикой',
            body: 'Принцип неопределённости и корпускулярно-волновой дуализм описывают квантовые состояния через вероятности.'
          }
        }
      ]
    },
    'feynman-plate': {
      title: 'Качающаяся тарелка в столовой и радость игры с физикой',
      eraLabel: 'Квантовая физика · 1918–1988',
      readTime: '6 мин чтения',
      branch: 'Квантовая электродинамика · Механика',
      lead: 'Устав после войны, Ричард Фейнман решил заниматься только тем, что приносит радость. Однажды в столовой Корнелла кто-то подбросил тарелку с красной каймой.',
      takeaway: 'Любопытству не нужна громкая цель: иногда маленькая игровая задачка открывает дорогу к лучшей работе.',
      sections: [
        { heading: '1. Потерянное вдохновение после Лос-Аламоса' },
        { heading: '2. Вращающаяся тарелка и отношение два к одному' },
        {
          heading: '3. От шутливой задачи обратно к нобелевской физике',
          quote: {
            text: 'Это не имело никакого значения. Я делал это просто ради удовольствия.',
            cite: 'Ричард Фейнман'
          }
        }
      ]
    },
    'maxwell-saturn': {
      title: 'Тихий поэт, доказавший, что свет — это танец электричества и магнетизма',
      eraLabel: 'Классика · 1831–1879',
      readTime: '7 мин чтения',
      branch: 'Электромагнетизм · Волны и оптика',
      lead: 'Задолго до изобретения радио Джеймс Клерк Максвелл перевёл рисунки силовых линий Фарадея в четыре уравнения — и из них сама собой вышла скорость света.',
      takeaway: 'Объединение двух теорий не просто наводит порядок на доске, а открывает скрытый спектр реальности.',
      sections: [
        { heading: '1. Загадка колец Сатурна' },
        { heading: '2. Превращение рисунков в уравнения' },
        {
          heading: '3. Число, совпавшее со скоростью света',
          quote: {
            text: 'Мы едва ли можем избежать вывода, что свет состоит из поперечных колебаний той же среды, которая вызывает электрические и магнитные явления.',
            cite: 'Джеймс Клерк Максвелл (1865)'
          }
        },
        {
          heading: '4. Волны, на которых держится современный мир',
          note: {
            title: 'Связь с физикой',
            body: 'Максвелл предсказал электромагнитные волны со скоростью c = 1 / √(ε₀·μ₀) ≈ 3×10⁸ м/с.'
          }
        }
      ]
    }
  }
};
