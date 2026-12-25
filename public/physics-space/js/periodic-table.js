(() => {
  'use strict';

  const CATS = {
    alkali:      { label: __t('s.3ea5ea76'),       color: '#ef4444' },
    alkaline:    { label: __t('s.6112c71b'),   color: '#f97316' },
    transition:  { label: __t('s.2f536cb3'), color: '#eab308' },
    post:        { label: __t('s.7450841a'),     color: '#14b8a6' },
    metalloid:   { label: __t('s.e86b8f39'),               color: '#22c55e' },
    nonmetal:    { label: 'Phi kim',             color: '#3b82f6' },
    halogen:     { label: 'Halogen',             color: '#8b5cf6' },
    noble:       { label: __t('s.8791458b'),            color: '#ec4899' },
    lanthanide:  { label: __t('s.225afc0d'),          color: '#06b6d4' },
    actinide:    { label: __t('s.0996d5ef'),            color: '#a855f7' }
  };

  // Tuple format:
  // [Z, sym, viName, enName, mass, cat, period, group, row, col, config, eneg, state, meltC, boilC, density, ox]
  // row/col: 1-based grid position (1..9 rows, 1..18 cols); row 8 = Lanthanides, row 9 = Actinides
  const ELEMENTS = [
    [1,'H',__t('s.d48fb80b'),'Hydrogen','1.008','nonmetal',1,1,1,1,'1s¹','2.20',__t('s.8ce20f05'),'-259.16','-252.87','0.00009','+1, -1'],
    [2,'He',__t('s.10c6ba1c'),'Helium','4.0026','noble',1,18,1,18,'1s²','—',__t('s.8ce20f05'),'-272.20','-268.93','0.00018','0'],
    [3,'Li','Liti','Lithium','6.94','alkali',2,1,2,1,'[He] 2s¹','0.98',__t('s.7909a58e'),'180.50','1342','0.534','+1'],
    [4,'Be','Beri','Beryllium','9.0122','alkaline',2,2,2,2,'[He] 2s²','1.57',__t('s.7909a58e'),'1287','2471','1.85','+2'],
    [5,'B','Bo','Boron','10.81','metalloid',2,13,2,13,'[He] 2s² 2p¹','2.04',__t('s.7909a58e'),'2076','3927','2.34','+3'],
    [6,'C','Cacbon','Carbon','12.011','nonmetal',2,14,2,14,'[He] 2s² 2p²','2.55',__t('s.7909a58e'),'3550','4827','2.267','+4, +2, -4'],
    [7,'N',__t('s.eb1ebda0'),'Nitrogen','14.007','nonmetal',2,15,2,15,'[He] 2s² 2p³','3.04',__t('s.8ce20f05'),'-210.00','-195.79','0.00125','-3, +3, +5'],
    [8,'O','Oxi','Oxygen','15.999','nonmetal',2,16,2,16,'[He] 2s² 2p⁴','3.44',__t('s.8ce20f05'),'-218.79','-182.96','0.00143','-2'],
    [9,'F','Flo','Fluorine','18.998','halogen',2,17,2,17,'[He] 2s² 2p⁵','3.98',__t('s.8ce20f05'),'-219.67','-188.11','0.00170','-1'],
    [10,'Ne',__t('s.0e7e3ba1'),'Neon','20.180','noble',2,18,2,18,'[He] 2s² 2p⁶','—',__t('s.8ce20f05'),'-248.59','-246.05','0.00090','0'],
    [11,'Na','Natri','Sodium','22.990','alkali',3,1,3,1,'[Ne] 3s¹','0.93',__t('s.7909a58e'),'97.79','883','0.968','+1'],
    [12,'Mg',__t('s.fa69e8b4'),'Magnesium','24.305','alkaline',3,2,3,2,'[Ne] 3s²','1.31',__t('s.7909a58e'),'650','1091','1.738','+2'],
    [13,'Al',__t('s.e3bae559'),'Aluminium','26.982','post',3,13,3,13,'[Ne] 3s² 3p¹','1.61',__t('s.7909a58e'),'660.32','2470','2.70','+3'],
    [14,'Si','Silic','Silicon','28.085','metalloid',3,14,3,14,'[Ne] 3s² 3p²','1.90',__t('s.7909a58e'),'1414','3265','2.329','+4, -4'],
    [15,'P',__t('s.2eb934a6'),'Phosphorus','30.974','nonmetal',3,15,3,15,'[Ne] 3s² 3p³','2.19',__t('s.7909a58e'),'44.15','280.5','1.823','+5, +3, -3'],
    [16,'S',__t('s.577dbe17'),'Sulfur','32.06','nonmetal',3,16,3,16,'[Ne] 3s² 3p⁴','2.58',__t('s.7909a58e'),'115.21','444.6','2.07','-2, +4, +6'],
    [17,'Cl','Clo','Chlorine','35.45','halogen',3,17,3,17,'[Ne] 3s² 3p⁵','3.16',__t('s.8ce20f05'),'-101.5','-34.04','0.00321','-1, +1, +5, +7'],
    [18,'Ar','Argon','Argon','39.948','noble',3,18,3,18,'[Ne] 3s² 3p⁶','—',__t('s.8ce20f05'),'-189.34','-185.85','0.00178','0'],
    [19,'K','Kali','Potassium','39.098','alkali',4,1,4,1,'[Ar] 4s¹','0.82',__t('s.7909a58e'),'63.5','759','0.862','+1'],
    [20,'Ca','Canxi','Calcium','40.078','alkaline',4,2,4,2,'[Ar] 4s²','1.00',__t('s.7909a58e'),'842','1484','1.55','+2'],
    [21,'Sc',__t('s.74fae23d'),'Scandium','44.956','transition',4,3,4,3,'[Ar] 3d¹ 4s²','1.36',__t('s.7909a58e'),'1541','2836','2.985','+3'],
    [22,'Ti','Titan','Titanium','47.867','transition',4,4,4,4,'[Ar] 3d² 4s²','1.54',__t('s.7909a58e'),'1668','3287','4.506','+4, +3'],
    [23,'V',__t('s.99def700'),'Vanadium','50.942','transition',4,5,4,5,'[Ar] 3d³ 4s²','1.63',__t('s.7909a58e'),'1910','3407','6.11','+5, +4, +3, +2'],
    [24,'Cr','Crom','Chromium','51.996','transition',4,6,4,6,'[Ar] 3d⁵ 4s¹','1.66',__t('s.7909a58e'),'1907','2671','7.19','+6, +3, +2'],
    [25,'Mn','Mangan','Manganese','54.938','transition',4,7,4,7,'[Ar] 3d⁵ 4s²','1.55',__t('s.7909a58e'),'1246','2061','7.21','+7, +4, +2'],
    [26,'Fe',__t('s.ee580152'),'Iron','55.845','transition',4,8,4,8,'[Ar] 3d⁶ 4s²','1.83',__t('s.7909a58e'),'1538','2862','7.874','+3, +2'],
    [27,'Co','Coban','Cobalt','58.933','transition',4,9,4,9,'[Ar] 3d⁷ 4s²','1.88',__t('s.7909a58e'),'1495','2927','8.90','+3, +2'],
    [28,'Ni','Niken','Nickel','58.693','transition',4,10,4,10,'[Ar] 3d⁸ 4s²','1.91',__t('s.7909a58e'),'1455','2913','8.908','+2'],
    [29,'Cu',__t('s.86eae5b9'),'Copper','63.546','transition',4,11,4,11,'[Ar] 3d¹⁰ 4s¹','1.90',__t('s.7909a58e'),'1084.62','2562','8.96','+2, +1'],
    [30,'Zn',__t('s.08acbe5a'),'Zinc','65.38','transition',4,12,4,12,'[Ar] 3d¹⁰ 4s²','1.65',__t('s.7909a58e'),'419.53','907','7.14','+2'],
    [31,'Ga','Gali','Gallium','69.723','post',4,13,4,13,'[Ar] 3d¹⁰ 4s² 4p¹','1.81',__t('s.7909a58e'),'29.76','2400','5.91','+3'],
    [32,'Ge','Gecmani','Germanium','72.630','metalloid',4,14,4,14,'[Ar] 3d¹⁰ 4s² 4p²','2.01',__t('s.7909a58e'),'938.25','2833','5.323','+4, +2'],
    [33,'As','Asen','Arsenic','74.922','metalloid',4,15,4,15,'[Ar] 3d¹⁰ 4s² 4p³','2.18',__t('s.7909a58e'),'817','614','5.727','+5, +3, -3'],
    [34,'Se','Selen','Selenium','78.971','nonmetal',4,16,4,16,'[Ar] 3d¹⁰ 4s² 4p⁴','2.55',__t('s.7909a58e'),'221','685','4.81','-2, +4, +6'],
    [35,'Br','Brom','Bromine','79.904','halogen',4,17,4,17,'[Ar] 3d¹⁰ 4s² 4p⁵','2.96',__t('s.184969ed'),'-7.2','58.8','3.103','-1, +1, +5'],
    [36,'Kr','Kripton','Krypton','83.798','noble',4,18,4,18,'[Ar] 3d¹⁰ 4s² 4p⁶','3.00',__t('s.8ce20f05'),'-157.37','-153.41','0.00375','0, +2'],
    [37,'Rb',__t('s.0aeb61dd'),'Rubidium','85.468','alkali',5,1,5,1,'[Kr] 5s¹','0.82',__t('s.7909a58e'),'39.30','688','1.532','+1'],
    [38,'Sr','Stronti','Strontium','87.62','alkaline',5,2,5,2,'[Kr] 5s²','0.95',__t('s.7909a58e'),'777','1377','2.64','+2'],
    [39,'Y','Ytri','Yttrium','88.906','transition',5,3,5,3,'[Kr] 4d¹ 5s²','1.22',__t('s.7909a58e'),'1526','3345','4.472','+3'],
    [40,'Zr','Zirconi','Zirconium','91.224','transition',5,4,5,4,'[Kr] 4d² 5s²','1.33',__t('s.7909a58e'),'1855','4409','6.52','+4'],
    [41,'Nb','Niobi','Niobium','92.906','transition',5,5,5,5,'[Kr] 4d⁴ 5s¹','1.6',__t('s.7909a58e'),'2477','4744','8.57','+5, +3'],
    [42,'Mo',__t('s.545880cc'),'Molybdenum','95.95','transition',5,6,5,6,'[Kr] 4d⁵ 5s¹','2.16',__t('s.7909a58e'),'2623','4639','10.28','+6, +4'],
    [43,'Tc','Tecneti','Technetium','[98]','transition',5,7,5,7,'[Kr] 4d⁵ 5s²','1.9',__t('s.7909a58e'),'2157','4265','11','+7, +4'],
    [44,'Ru','Ruteni','Ruthenium','101.07','transition',5,8,5,8,'[Kr] 4d⁷ 5s¹','2.2',__t('s.7909a58e'),'2334','4150','12.45','+4, +3'],
    [45,'Rh',__t('s.26f4c36d'),'Rhodium','102.91','transition',5,9,5,9,'[Kr] 4d⁸ 5s¹','2.28',__t('s.7909a58e'),'1964','3695','12.41','+3'],
    [46,'Pd',__t('s.6c75d7b7'),'Palladium','106.42','transition',5,10,5,10,'[Kr] 4d¹⁰','2.20',__t('s.7909a58e'),'1554.9','2963','12.023','+2, +4'],
    [47,'Ag',__t('s.7386c9c6'),'Silver','107.87','transition',5,11,5,11,'[Kr] 4d¹⁰ 5s¹','1.93',__t('s.7909a58e'),'961.78','2162','10.49','+1'],
    [48,'Cd',__t('s.58ec99e9'),'Cadmium','112.41','transition',5,12,5,12,'[Kr] 4d¹⁰ 5s²','1.69',__t('s.7909a58e'),'321.07','767','8.65','+2'],
    [49,'In',__t('s.9c159369'),'Indium','114.82','post',5,13,5,13,'[Kr] 4d¹⁰ 5s² 5p¹','1.78',__t('s.7909a58e'),'156.60','2072','7.31','+3'],
    [50,'Sn',__t('s.7b2926f8'),'Tin','118.71','post',5,14,5,14,'[Kr] 4d¹⁰ 5s² 5p²','1.96',__t('s.7909a58e'),'231.93','2602','7.265','+4, +2'],
    [51,'Sb','Antimon','Antimony','121.76','metalloid',5,15,5,15,'[Kr] 4d¹⁰ 5s² 5p³','2.05',__t('s.7909a58e'),'630.63','1587','6.697','+5, +3, -3'],
    [52,'Te','Telu','Tellurium','127.60','metalloid',5,16,5,16,'[Kr] 4d¹⁰ 5s² 5p⁴','2.1',__t('s.7909a58e'),'449.51','988','6.24','+6, +4, -2'],
    [53,'I','Iot','Iodine','126.90','halogen',5,17,5,17,'[Kr] 4d¹⁰ 5s² 5p⁵','2.66',__t('s.7909a58e'),'113.7','184.3','4.933','-1, +1, +5, +7'],
    [54,'Xe','Xenon','Xenon','131.29','noble',5,18,5,18,'[Kr] 4d¹⁰ 5s² 5p⁶','2.6',__t('s.8ce20f05'),'-111.75','-108.1','0.00589','0, +2, +4, +6'],
    [55,'Cs','Xesi','Caesium','132.91','alkali',6,1,6,1,'[Xe] 6s¹','0.79',__t('s.7909a58e'),'28.5','671','1.93','+1'],
    [56,'Ba','Bari','Barium','137.33','alkaline',6,2,6,2,'[Xe] 6s²','0.89',__t('s.7909a58e'),'727','1897','3.51','+2'],
    [57,'La','Lanthan','Lanthanum','138.91','lanthanide',6,3,8,4,'[Xe] 5d¹ 6s²','1.10',__t('s.7909a58e'),'920','3464','6.162','+3'],
    [58,'Ce','Xeri','Cerium','140.12','lanthanide',6,3,8,5,'[Xe] 4f¹ 5d¹ 6s²','1.12',__t('s.7909a58e'),'795','3443','6.770','+3, +4'],
    [59,'Pr',__t('s.03cc5528'),'Praseodymium','140.91','lanthanide',6,3,8,6,'[Xe] 4f³ 6s²','1.13',__t('s.7909a58e'),'935','3520','6.77','+3'],
    [60,'Nd',__t('s.3324dbce'),'Neodymium','144.24','lanthanide',6,3,8,7,'[Xe] 4f⁴ 6s²','1.14',__t('s.7909a58e'),'1024','3074','7.01','+3'],
    [61,'Pm','Prometi','Promethium','[145]','lanthanide',6,3,8,8,'[Xe] 4f⁵ 6s²','1.13',__t('s.7909a58e'),'1042','3000','7.26','+3'],
    [62,'Sm','Samari','Samarium','150.36','lanthanide',6,3,8,9,'[Xe] 4f⁶ 6s²','1.17',__t('s.7909a58e'),'1072','1794','7.52','+3, +2'],
    [63,'Eu','Europi','Europium','151.96','lanthanide',6,3,8,10,'[Xe] 4f⁷ 6s²','1.2',__t('s.7909a58e'),'826','1529','5.244','+3, +2'],
    [64,'Gd',__t('s.3c2ffef9'),'Gadolinium','157.25','lanthanide',6,3,8,11,'[Xe] 4f⁷ 5d¹ 6s²','1.20',__t('s.7909a58e'),'1312','3273','7.90','+3'],
    [65,'Tb','Tebi','Terbium','158.93','lanthanide',6,3,8,12,'[Xe] 4f⁹ 6s²','1.2',__t('s.7909a58e'),'1356','3230','8.23','+3'],
    [66,'Dy',__t('s.ad27d77e'),'Dysprosium','162.50','lanthanide',6,3,8,13,'[Xe] 4f¹⁰ 6s²','1.22',__t('s.7909a58e'),'1407','2567','8.540','+3'],
    [67,'Ho','Honmi','Holmium','164.93','lanthanide',6,3,8,14,'[Xe] 4f¹¹ 6s²','1.23',__t('s.7909a58e'),'1461','2720','8.79','+3'],
    [68,'Er','Eribi','Erbium','167.26','lanthanide',6,3,8,15,'[Xe] 4f¹² 6s²','1.24',__t('s.7909a58e'),'1529','2868','9.066','+3'],
    [69,'Tm','Tuli','Thulium','168.93','lanthanide',6,3,8,16,'[Xe] 4f¹³ 6s²','1.25',__t('s.7909a58e'),'1545','1950','9.32','+3'],
    [70,'Yb','Ytecbi','Ytterbium','173.05','lanthanide',6,3,8,17,'[Xe] 4f¹⁴ 6s²','1.1',__t('s.7909a58e'),'824','1196','6.90','+3, +2'],
    [71,'Lu','Luteti','Lutetium','174.97','lanthanide',6,3,8,18,'[Xe] 4f¹⁴ 5d¹ 6s²','1.27',__t('s.7909a58e'),'1652','3402','9.841','+3'],
    [72,'Hf','Hafni','Hafnium','178.49','transition',6,4,6,4,'[Xe] 4f¹⁴ 5d² 6s²','1.3',__t('s.7909a58e'),'2233','4603','13.31','+4'],
    [73,'Ta','Tantan','Tantalum','180.95','transition',6,5,6,5,'[Xe] 4f¹⁴ 5d³ 6s²','1.5',__t('s.7909a58e'),'3017','5458','16.69','+5'],
    [74,'W','Vonfram','Tungsten','183.84','transition',6,6,6,6,'[Xe] 4f¹⁴ 5d⁴ 6s²','2.36',__t('s.7909a58e'),'3422','5930','19.25','+6, +4'],
    [75,'Re','Reni','Rhenium','186.21','transition',6,7,6,7,'[Xe] 4f¹⁴ 5d⁵ 6s²','1.9',__t('s.7909a58e'),'3186','5596','21.02','+7, +4'],
    [76,'Os','Osimi','Osmium','190.23','transition',6,8,6,8,'[Xe] 4f¹⁴ 5d⁶ 6s²','2.2',__t('s.7909a58e'),'3033','5012','22.59','+8, +4'],
    [77,'Ir',__t('s.fe78b05b'),'Iridium','192.22','transition',6,9,6,9,'[Xe] 4f¹⁴ 5d⁷ 6s²','2.20',__t('s.7909a58e'),'2446','4428','22.56','+4, +3'],
    [78,'Pt','Platin','Platinum','195.08','transition',6,10,6,10,'[Xe] 4f¹⁴ 5d⁹ 6s¹','2.28',__t('s.7909a58e'),'1768.3','3825','21.45','+4, +2'],
    [79,'Au',__t('s.27d57aed'),'Gold','196.97','transition',6,11,6,11,'[Xe] 4f¹⁴ 5d¹⁰ 6s¹','2.54',__t('s.7909a58e'),'1064.18','2970','19.30','+3, +1'],
    [80,'Hg',__t('s.4bdad60d'),'Mercury','200.59','transition',6,12,6,12,'[Xe] 4f¹⁴ 5d¹⁰ 6s²','2.00',__t('s.184969ed'),'-38.83','356.73','13.534','+2, +1'],
    [81,'Tl','Tali','Thallium','204.38','post',6,13,6,13,'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p¹','1.62',__t('s.7909a58e'),'304','1473','11.85','+1, +3'],
    [82,'Pb',__t('s.c6654be6'),'Lead','207.2','post',6,14,6,14,'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²','2.33',__t('s.7909a58e'),'327.46','1749','11.34','+2, +4'],
    [83,'Bi','Bitmut','Bismuth','208.98','post',6,15,6,15,'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p³','2.02',__t('s.7909a58e'),'271.5','1564','9.78','+3, +5'],
    [84,'Po','Poloni','Polonium','[209]','post',6,16,6,16,'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁴','2.0',__t('s.7909a58e'),'254','962','9.196','+4, +2'],
    [85,'At','Astatin','Astatine','[210]','halogen',6,17,6,17,'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁵','2.2',__t('s.7909a58e'),'302','337','6.35','-1, +1'],
    [86,'Rn',__t('s.b1b8b841'),'Radon','[222]','noble',6,18,6,18,'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁶','2.2',__t('s.8ce20f05'),'-71','-61.7','0.00973','0, +2'],
    [87,'Fr','Franxi','Francium','[223]','alkali',7,1,7,1,'[Rn] 7s¹','0.7',__t('s.7909a58e'),'27','677','2.48','+1'],
    [88,'Ra',__t('s.3f1de0e0'),'Radium','[226]','alkaline',7,2,7,2,'[Rn] 7s²','0.9',__t('s.7909a58e'),'700','1737','5.5','+2'],
    [89,'Ac','Actini','Actinium','[227]','actinide',7,3,9,4,'[Rn] 6d¹ 7s²','1.1',__t('s.7909a58e'),'1050','3198','10.07','+3'],
    [90,'Th','Thori','Thorium','232.04','actinide',7,3,9,5,'[Rn] 6d² 7s²','1.3',__t('s.7909a58e'),'1750','4788','11.72','+4'],
    [91,'Pa','Protactini','Protactinium','231.04','actinide',7,3,9,6,'[Rn] 5f² 6d¹ 7s²','1.5',__t('s.7909a58e'),'1568','4027','15.37','+5, +4'],
    [92,'U','Urani','Uranium','238.03','actinide',7,3,9,7,'[Rn] 5f³ 6d¹ 7s²','1.38',__t('s.7909a58e'),'1132.2','4131','19.1','+6, +4'],
    [93,'Np','Neptuni','Neptunium','[237]','actinide',7,3,9,8,'[Rn] 5f⁴ 6d¹ 7s²','1.36',__t('s.7909a58e'),'644','3902','20.45','+5, +4, +6'],
    [94,'Pu','Plutoni','Plutonium','[244]','actinide',7,3,9,9,'[Rn] 5f⁶ 7s²','1.28',__t('s.7909a58e'),'639.4','3228','19.85','+4, +3, +6'],
    [95,'Am','Amerixi','Americium','[243]','actinide',7,3,9,10,'[Rn] 5f⁷ 7s²','1.3',__t('s.7909a58e'),'1176','2607','13.67','+3'],
    [96,'Cm','Curi','Curium','[247]','actinide',7,3,9,11,'[Rn] 5f⁷ 6d¹ 7s²','1.3',__t('s.7909a58e'),'1340','3110','13.51','+3'],
    [97,'Bk','Berkeli','Berkelium','[247]','actinide',7,3,9,12,'[Rn] 5f⁹ 7s²','1.3',__t('s.7909a58e'),'986','2627','14.78','+3, +4'],
    [98,'Cf','Califoni','Californium','[251]','actinide',7,3,9,13,'[Rn] 5f¹⁰ 7s²','1.3',__t('s.7909a58e'),'900','1470','15.1','+3'],
    [99,'Es','Einsteini','Einsteinium','[252]','actinide',7,3,9,14,'[Rn] 5f¹¹ 7s²','1.3',__t('s.7909a58e'),'860','996','8.84','+3'],
    [100,'Fm','Fecmi','Fermium','[257]','actinide',7,3,9,15,'[Rn] 5f¹² 7s²','1.3',__t('s.7909a58e'),'1527','—','9.7','+3'],
    [101,'Md',__t('s.19c7a3e9'),'Mendelevium','[258]','actinide',7,3,9,16,'[Rn] 5f¹³ 7s²','1.3',__t('s.7909a58e'),'827','—','10.3','+3, +2'],
    [102,'No','Nobeli','Nobelium','[259]','actinide',7,3,9,17,'[Rn] 5f¹⁴ 7s²','1.3',__t('s.7909a58e'),'827','—','9.9','+2, +3'],
    [103,'Lr','Lorenxi','Lawrencium','[266]','actinide',7,3,9,18,'[Rn] 5f¹⁴ 7s² 7p¹','1.3',__t('s.7909a58e'),'1627','—','15.6','+3'],
    [104,'Rf',__t('s.ebd7d6ff'),'Rutherfordium','[267]','transition',7,4,7,4,'[Rn] 5f¹⁴ 6d² 7s²','—',__t('s.7909a58e'),'—','—','—','+4'],
    [105,'Db',__t('s.50982f67'),'Dubnium','[268]','transition',7,5,7,5,'[Rn] 5f¹⁴ 6d³ 7s²','—',__t('s.7909a58e'),'—','—','—','+5'],
    [106,'Sg','Seaborgi','Seaborgium','[269]','transition',7,6,7,6,'[Rn] 5f¹⁴ 6d⁴ 7s²','—',__t('s.7909a58e'),'—','—','—','+6'],
    [107,'Bh','Bohri','Bohrium','[270]','transition',7,7,7,7,'[Rn] 5f¹⁴ 6d⁵ 7s²','—',__t('s.7909a58e'),'—','—','—','+7'],
    [108,'Hs','Hassi','Hassium','[277]','transition',7,8,7,8,'[Rn] 5f¹⁴ 6d⁶ 7s²','—',__t('s.7909a58e'),'—','—','—','+8'],
    [109,'Mt','Meitneri','Meitnerium','[278]','transition',7,9,7,9,'[Rn] 5f¹⁴ 6d⁷ 7s²','—',__t('s.7909a58e'),'—','—','—','—'],
    [110,'Ds',__t('s.35ff09af'),'Darmstadtium','[281]','transition',7,10,7,10,'[Rn] 5f¹⁴ 6d⁸ 7s²','—',__t('s.7909a58e'),'—','—','—','—'],
    [111,'Rg',__t('s.ae9c29d7'),'Roentgenium','[282]','transition',7,11,7,11,'[Rn] 5f¹⁴ 6d⁹ 7s²','—',__t('s.7909a58e'),'—','—','—','—'],
    [112,'Cn','Copernixi','Copernicium','[285]','transition',7,12,7,12,'[Rn] 5f¹⁴ 6d¹⁰ 7s²','—',__t('s.04520112'),'—','—','—','+2'],
    [113,'Nh','Nihoni','Nihonium','[286]','post',7,13,7,13,'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p¹','—',__t('s.7909a58e'),'—','—','—','+1, +3'],
    [114,'Fl','Flerovi','Flerovium','[289]','post',7,14,7,14,'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p²','—',__t('s.7909a58e'),'—','—','—','+2'],
    [115,'Mc','Moscovi','Moscovium','[290]','post',7,15,7,15,'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p³','—',__t('s.7909a58e'),'—','—','—','+1, +3'],
    [116,'Lv','Livermori','Livermorium','[293]','post',7,16,7,16,'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁴','—',__t('s.7909a58e'),'—','—','—','+2'],
    [117,'Ts','Tennessine','Tennessine','[294]','halogen',7,17,7,17,'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁵','—',__t('s.7909a58e'),'—','—','—','—'],
    [118,'Og','Oganesson','Oganesson','[294]','noble',7,18,7,18,'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶','—',__t('s.7909a58e'),'—','—','—','0']
  ];

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }

  function wikiViUrl(viName, enName) {
    return `https://vi.wikipedia.org/wiki/${encodeURIComponent(viName)}`;
  }
  function wikiEnUrl(enName) {
    return `https://en.wikipedia.org/wiki/${encodeURIComponent(enName)}`;
  }

  function buildPeriodicTable(container) {
    if (!container || container.dataset.ptInit === '1') return;
    container.dataset.ptInit = '1';

    let activeCat = null;
    let selectedZ = 29; // Default: Cu (Copper) — relevant to Electrolysis & Physics!

    container.innerHTML = __t('s.6a3989fd');

    const legendEl = container.querySelector('#ptLegend');
    const gridEl = container.querySelector('#ptGrid');
    const detailEl = container.querySelector('#ptDetail');
    const searchEl = container.querySelector('#ptSearch');

    // Legend pills
    const allPill = document.createElement('button');
    allPill.type = 'button';
    allPill.className = 'pt-leg-pill active';
    allPill.textContent = __t('s.77ccc103');
    allPill.addEventListener('click', () => {
      activeCat = null;
      syncFilters();
    });
    legendEl.appendChild(allPill);

    Object.entries(CATS).forEach(([k, info]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pt-leg-pill';
      btn.dataset.cat = k;
      btn.innerHTML = `<span class="pt-dot" style="background:${info.color}"></span>${info.label}`;
      btn.addEventListener('click', () => {
        activeCat = (activeCat === k) ? null : k;
        syncFilters();
      });
      legendEl.appendChild(btn);
    });

    // Place lanthanide/actinide range markers in main table
    const mkPlaceholder = (row, col, txt, cat) => {
      const ph = document.createElement('div');
      ph.className = 'pt-placeholder';
      ph.style.gridRow = String(row);
      ph.style.gridColumn = String(col);
      ph.style.setProperty('--pt-c', CATS[cat].color);
      ph.textContent = txt;
      gridEl.appendChild(ph);
    };
    mkPlaceholder(6, 3, '57–71', 'lanthanide');
    mkPlaceholder(7, 3, '89–103', 'actinide');

    // Small gap labels on rows 8 & 9 cols 1..3
    const mkRowLabel = (row, txt) => {
      const lb = document.createElement('div');
      lb.className = 'pt-series-lbl';
      lb.style.gridRow = String(row);
      lb.style.gridColumn = '1 / span 3';
      lb.textContent = txt;
      gridEl.appendChild(lb);
    };
    mkRowLabel(8, 'Lanthan →');
    mkRowLabel(9, 'Actin →');

    const cellsByZ = new Map();
    ELEMENTS.forEach(el => {
      const [Z, sym, vi, en, mass, cat, period, group, row, col] = el;
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'pt-cell';
      cell.dataset.z = String(Z);
      cell.dataset.cat = cat;
      cell.style.gridRow = String(row);
      cell.style.gridColumn = String(col);
      cell.style.setProperty('--pt-c', CATS[cat].color);
      cell.title = `${Z}. ${vi} (${en}) — ${mass}`;
      cell.innerHTML = `<span class="pt-z">${Z}</span><strong class="pt-sym">${sym}</strong><span class="pt-m">${mass}</span>`;
      cell.addEventListener('click', () => {
        selectedZ = Z;
        renderDetail(el);
        cellsByZ.forEach((c, cz) => c.classList.toggle('is-selected', cz === Z));
      });
      gridEl.appendChild(cell);
      cellsByZ.set(Z, cell);
    });

    const PT_UI = {
      vi: {
        all: 'Tất cả (118)',
        search: 'Tìm nguyên tố (ví dụ: Sắt, Fe, 26, Gold)...',
        periodGroup: 'Chu kỳ / Nhóm',
        pgVal: (p, g) => `CK ${p} · Nhóm ${g}`,
        state: 'Trạng thái (25 °C)',
        eneg: 'Độ âm điện',
        dens: 'Khối lượng riêng',
        melt: 'Nóng chảy',
        boil: 'Sôi',
        config: 'Cấu hình electron',
        ox: 'Số oxi hóa phổ biến',
        wiki1: 'Tra cứu Wikipedia (VI) ↗',
        wiki2: 'Wikipedia (EN) ↗',
        cats: {
          alkali: 'Kim loại kiềm', alkaline: 'Kim loại kiềm thổ', transition: 'Kim loại chuyển tiếp',
          post: 'Kim loại hậu chuyển tiếp', metalloid: 'Á kim', nonmetal: 'Phi kim',
          halogen: 'Halogen', noble: 'Khí hiếm', lanthanide: 'Họ Lantan', actinide: 'Họ Actini'
        }
      },
      en: {
        all: 'All (118)',
        search: 'Search elements (e.g., Iron, Fe, 26, Gold)...',
        periodGroup: 'Period / Group',
        pgVal: (p, g) => `Period ${p} · Group ${g}`,
        state: 'State (25 °C)',
        eneg: 'Electronegativity',
        dens: 'Density',
        melt: 'Melting point',
        boil: 'Boiling point',
        config: 'Electron configuration',
        ox: 'Common oxidation states',
        wiki1: 'Look up on Wikipedia (EN) ↗',
        wiki2: 'Wikipedia (VI) ↗',
        cats: {
          alkali: 'Alkali metals', alkaline: 'Alkaline earth metals', transition: 'Transition metals',
          post: 'Post-transition metals', metalloid: 'Metalloids', nonmetal: 'Nonmetals',
          halogen: 'Halogens', noble: 'Noble gases', lanthanide: 'Lanthanides', actinide: 'Actinides'
        }
      },
      de: {
        all: 'Alle (118)',
        search: 'Element suchen (z. B. Eisen, Fe, 26, Gold)...',
        periodGroup: 'Periode / Gruppe',
        pgVal: (p, g) => `Periode ${p} · Gruppe ${g}`,
        state: 'Zustand (25 °C)',
        eneg: 'Elektronegativität',
        dens: 'Dichte',
        melt: 'Schmelzpunkt',
        boil: 'Siedepunkt',
        config: 'Elektronenkonfiguration',
        ox: 'Häufige Oxidationsstufen',
        wiki1: 'Wikipedia (EN) ↗',
        wiki2: 'Wikipedia (VI) ↗',
        cats: {
          alkali: 'Alkalimetalle', alkaline: 'Erdalkalimetalle', transition: 'Übergangsmetalle',
          post: 'Nachübergangsmetalle', metalloid: 'Halbmetalle', nonmetal: 'Nichtmetalle',
          halogen: 'Halogene', noble: 'Edelgase', lanthanide: 'Lanthanoide', actinide: 'Actinoide'
        }
      },
      ru: {
        all: 'Все (118)',
        search: 'Поиск элемента (напр., Железо, Fe, 26, Gold)...',
        periodGroup: 'Период / Группа',
        pgVal: (p, g) => `Период ${p} · Группа ${g}`,
        state: 'Состояние (25 °C)',
        eneg: 'Электроотрицательность',
        dens: 'Плотность',
        melt: 'Плавление',
        boil: 'Кипение',
        config: 'Электронная конфигурация',
        ox: 'Степени окисления',
        wiki1: 'Wikipedia (EN) ↗',
        wiki2: 'Wikipedia (VI) ↗',
        cats: {
          alkali: 'Щелочные металлы', alkaline: 'Щёлочноземельные металлы', transition: 'Переходные металлы',
          post: 'Постпереходные металлы', metalloid: 'Металлоиды', nonmetal: 'Неметаллы',
          halogen: 'Галогены', noble: 'Благородные газы', lanthanide: 'Лантаноиды', actinide: 'Актиноиды'
        }
      }
    };

    function getPtLang() {
      const raw = (window.__PLAB_I18N__?.getLang?.() || document.documentElement.lang || 'vi').toLowerCase();
      if (raw.startsWith('en')) return 'en';
      if (raw.startsWith('de')) return 'de';
      if (raw.startsWith('ru')) return 'ru';
      return 'vi';
    }

    function renderDetail(el) {
      const lang = getPtLang();
      const ui = PT_UI[lang] || PT_UI.vi;
      const [Z, sym, vi, en, mass, cat, period, group, row, col, config, eneg, state, melt, boil, dens, ox] = el;
      const cInfo = CATS[cat];
      const catLbl = ui.cats[cat] || cInfo.label;
      const wVi = wikiViUrl(vi, en);
      const wEn = wikiEnUrl(en);
      const primaryUrl = lang === 'vi' ? wVi : wEn;
      const secondaryUrl = lang === 'vi' ? wEn : wVi;
      const titleMain = lang === 'vi' ? vi : en;
      const titleSub = lang === 'vi' ? en : vi;
      detailEl.innerHTML = `
        <div class="pt-d-head" style="--pt-c:${cInfo.color}">
          <div class="pt-d-badge">
            <span class="pt-d-z">${Z}</span>
            <strong>${sym}</strong>
            <small>${mass}</small>
          </div>
          <div class="pt-d-title">
            <h4>${titleMain}</h4>
            <div class="pt-d-en">${titleSub}</div>
            <span class="pt-d-cat">${catLbl}</span>
          </div>
        </div>
        <div class="pt-d-stats">
          <div class="pt-stat"><span>${ui.periodGroup}</span><strong>${ui.pgVal(period, group)}</strong></div>
          <div class="pt-stat"><span>${ui.state}</span><strong>${state}</strong></div>
          <div class="pt-stat"><span>${ui.eneg}</span><strong>${eneg}</strong></div>
          <div class="pt-stat"><span>${ui.dens}</span><strong>${dens === '—' ? '—' : dens + ' g/cm³'}</strong></div>
          <div class="pt-stat"><span>${ui.melt}</span><strong>${melt === '—' ? '—' : melt + ' °C'}</strong></div>
          <div class="pt-stat"><span>${ui.boil}</span><strong>${boil === '—' ? '—' : boil + ' °C'}</strong></div>
          <div class="pt-stat pt-span2"><span>${ui.config}</span><strong>${config}</strong></div>
          <div class="pt-stat pt-span2"><span>${ui.ox}</span><strong>${ox}</strong></div>
        </div>
        <div class="pt-d-actions">
          <a class="pt-wiki-btn" href="${primaryUrl}" target="_blank" rel="noopener noreferrer">${ui.wiki1}</a>
          <a class="pt-wiki-btn pt-wiki-en" href="${secondaryUrl}" target="_blank" rel="noopener noreferrer">${ui.wiki2}</a>
        </div>
      `;
    }

    function syncFilters() {
      const q = norm(searchEl.value.trim());
      legendEl.querySelectorAll('.pt-leg-pill').forEach(p => {
        if (!p.dataset.cat) p.classList.toggle('active', !activeCat);
        else p.classList.toggle('active', activeCat === p.dataset.cat);
      });
      let firstMatch = null;
      ELEMENTS.forEach(el => {
        const [Z, sym, vi, en, , cat] = el;
        const cell = cellsByZ.get(Z);
        const catOk = !activeCat || cat === activeCat;
        const qOk = !q || String(Z) === q || norm(sym).includes(q) || norm(vi).includes(q) || norm(en).includes(q);
        const show = catOk && qOk;
        cell.classList.toggle('is-dim', !show);
        if (show && !firstMatch) firstMatch = el;
      });
      if (q && firstMatch && !cellsByZ.get(selectedZ)?.classList.contains('is-dim')) {
        return;
      }
      if (q && firstMatch) {
        selectedZ = firstMatch[0];
        renderDetail(firstMatch);
        cellsByZ.forEach((c, cz) => c.classList.toggle('is-selected', cz === selectedZ));
      }
    }

    searchEl.addEventListener('input', syncFilters);

    // Initialize default selection
    const defEl = ELEMENTS.find(e => e[0] === selectedZ) || ELEMENTS[0];
    renderDetail(defEl);
    cellsByZ.get(defEl[0])?.classList.add('is-selected');

    function refreshPtLang() {
      const lang = getPtLang();
      const ui = PT_UI[lang] || PT_UI.vi;
      searchEl.placeholder = ui.search;
      allPill.textContent = ui.all;
      legendEl.querySelectorAll('.pt-leg-pill[data-cat]').forEach(p => {
        const k = p.dataset.cat;
        const lbl = ui.cats[k] || CATS[k].label;
        p.innerHTML = `<span class="pt-dot" style="background:${CATS[k].color}"></span>${lbl}`;
      });
      const cur = ELEMENTS.find(e => e[0] === selectedZ) || ELEMENTS[0];
      renderDetail(cur);
    }
    refreshPtLang();
    document.addEventListener('plab:i18n-change', refreshPtLang);
  }

  window.__initPeriodicTable__ = buildPeriodicTable;
})();
