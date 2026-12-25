// Charts: every kind of chart, drawn, updated and turned into another one. Real data where a source is named, computed from a model, or marked as made up.
// Real data sets, all from public sources (NOAA, NASA GISTEMP, and the R packages datasets and HistData).
const CO2 = [315.98,316.91,317.64,318.45,318.99,319.62,320.04,321.37,322.18,323.05,324.62,325.68,326.32,327.46,329.68,330.19,331.13,332.03,333.84,335.41,336.83,338.76,340.12,341.48,343.15,344.87,346.35,347.61,349.31,351.69,353.2,354.45,355.7,356.54,357.21,358.96,360.97,362.74,363.88,366.84,368.54,369.71,371.32,373.45,375.98,377.7,379.98,382.09,384.02,385.83,387.64,390.1,391.85,394.06,396.74,398.81,401.01,404.41,406.76,408.72,411.65,414.21,416.41,418.53,421.08,424.61,427.35];
const GIS = [-19,-10,-11,-19,-29,-32,-32,-35,-18,-11,-37,-24,-27,-32,-31,-23,-12,-12,-28,-18,-9,-16,-30,-39,-49,-29,-23,-40,-43,-47,-43,-43,-36,-36,-16,-13,-33,-44,-29,-27,-26,-18,-28,-25,-26,-21,-9,-21,-20,-35,-15,-10,-17,-29,-13,-20,-16,-4,-3,-3,12,18,5,7,21,9,-7,-4,-10,-11,-18,-7,1,7,-15,-14,-21,4,7,3,-2,6,4,7,-20,-11,-5,-2,-8,7,3,-9,1,16,-8,-1,-11,17,6,16,27,33,13,32,16,12,18,33,41,29,44,41,22,24,31,45,34,47,62,40,40,53,62,60,53,67,62,64,51,63,70,58,62,65,73,87,99,90,82];
const SUN = [5,11,16,23,36,58,29,20,10,8,3,0,0,2,11,27,47,63,60,39,28,26,22,11,21,40,78,122,103,73,47,35,11,5,16,34,70,81,111,101,73,40,20,16,5,11,22,40,60,81,83,48,48,31,12,10,10,32,48,54,63,86,61,45,36,21,11,38,70,106,101,82,67,35,31,7,20,93,154,126,85,68,39,23,10,24,83,132,131,118,90,67,60,47,41,21,16,6,4,7,15,34,45,43,48,42,28,10,8,3,0,1,5,12,14,35,46,41,30,24,16,7,4,2,9,17,36,50,64,67,71,48,28,9,13,57,122,138,103,86,65,37,24,11,15,40,62,99,125,96,67,65,54,39,21,7,4,23,55,94,96,77,59,44,47,31,16,7,38,74,139,111,102,66,45,17,11,12,3,6,32,54,60,64,64,52,25,13,7,6,7,36,73,85,78,64,42,26,27,12,10,3,5,24,42,64,54,62,49,44,19,6,4,1,10,47,57,104,81,64,38,26,14,6,17,44,64,69,78,65,36,21,11,6,9,36,80,114,110,89,68,48,31,16,10,33,93,152,136,135,84,69,32,14,4,38,142,190,185,159,112,54,38,28,10,15,47,94,106,106,105,67,69,38,35,16,13,28,93,155,155,141,116,67,46,18,13,29,100];
const NOT = [40.6,40.8,44.4,46.7,54.1,58.5,57.7,56.4,54.3,50.5,42.9,39.8,44.2,39.8,45.1,47,54.1,58.7,66.3,59.9,57,54.2,39.7,42.8,37.5,38.7,39.5,42.1,55.7,57.8,56.8,54.3,54.3,47.1,41.8,41.7,41.8,40.1,42.9,45.8,49.2,52.7,64.2,59.6,54.4,49.2,36.3,37.6,39.3,37.5,38.3,45.5,53.2,57.7,60.8,58.2,56.4,49.8,44.4,43.6,40,40.5,40.8,45.1,53.8,59.4,63.5,61,53,50,38.1,36.3,39.2,43.4,43.4,48.9,50.6,56.8,62.5,62,57.5,46.7,41.6,39.8,39.4,38.5,45.3,47.1,51.7,55,60.4,60.5,54.7,50.3,42.3,35.2,40.8,41.1,42.8,47.3,50.9,56.4,62.2,60.5,55.4,50.2,43,37.3,34.8,31.3,41,43.9,53.1,56.9,62.5,60.3,59.8,49.2,42.9,41.9,41.6,37.1,41.2,46.9,51.2,60.4,60.1,61.6,57,50.9,43,38.8,37.1,38.4,38.4,46.5,53.5,58.4,60.6,58.2,53.8,46.6,45.5,40.6,42.4,38.4,40.3,44.6,50.9,57,62.1,63.5,56.3,47.3,43.6,41.8,36.2,39.3,44.5,48.7,54.2,60.8,65.5,64.9,60.1,50.2,42.1,35.8,39.4,38.2,40.4,46.9,53.4,59.6,66.5,60.4,59.2,51.2,42.8,45.8,40,42.6,43.5,47.1,50,60.5,64.6,64,56.8,48.6,44.2,36.4,37.3,35,44,43.9,52.7,58.6,60,61.1,58.1,49.6,41.6,41.3,40.8,41,38.4,47.4,54.1,58.6,61.4,61.8,56.3,50.9,41.4,37.1,42.1,41.2,47.3,46.6,52.4,59,59.6,60.4,57,50.7,47.8,39.2,39.4,40.9,42.4,47.8,52.4,58,60.7,61.8,58.2,46.7,46.6,37.8];
const AIR = [112,118,132,129,121,135,148,148,136,119,104,118,115,126,141,135,125,149,170,170,158,133,114,140,145,150,178,163,172,178,199,199,184,162,146,166,171,180,193,181,183,218,230,242,209,191,172,194,196,196,236,235,229,243,264,272,237,211,180,201,204,188,235,227,234,264,302,293,259,229,203,229,242,233,267,269,270,315,364,347,312,274,237,278,284,277,317,313,318,374,413,405,355,306,271,306,315,301,356,348,355,422,465,467,404,347,305,336,340,318,362,348,363,435,491,505,404,359,310,337,360,342,406,396,420,472,548,559,463,407,362,405,417,391,419,461,472,535,622,606,508,461,390,432];
const NILE = [1120,1160,963,1210,1160,1160,813,1230,1370,1140,995,935,1110,994,1020,960,1180,799,958,1140,1100,1210,1150,1250,1260,1220,1030,1100,774,840,874,694,940,833,701,916,692,1020,1050,969,831,726,456,824,702,1120,1100,832,764,821,768,845,864,862,698,845,744,796,1040,759,781,865,845,944,984,897,822,1010,771,676,649,846,812,742,801,1040,860,874,848,890,744,749,838,1050,918,986,797,923,975,815,1020,906,901,1170,912,746,919,718,714,740];
const LYNX = [269,321,585,871,1475,2821,3928,5943,4950,2577,523,98,184,279,409,2285,2685,3409,1824,409,151,45,68,213,546,1033,2129,2536,957,361,377,225,360,731,1638,2725,2871,2119,684,299,236,245,552,1623,3311,6721,4254,687,255,473,358,784,1594,1676,2251,1426,756,299,201,229,469,736,2042,2811,4431,2511,389,73,39,49,59,188,377,1292,4031,3495,587,105,153,387,758,1307,3465,6991,6313,3794,1836,345,382,808,1388,2713,3800,3091,2985,3790,674,81,80,108,229,399,1132,2432,3574,2935,1537,529,485,662,1000,1590,2657,3396];
const NH = [49.9,52.3,49.4,51.1,49.4,47.9,49.8,50.9,49.3,51.9,50.8,49.6,49.3,50.6,48.4,50.7,50.9,50.6,51.5,52.8,51.8,51.1,49.8,50.2,50.4,51.6,51.8,50.9,48.8,51.7,51,50.6,51.7,51.5,52.1,51.3,51,54,51.4,52.7,53.1,54.6,52,52,50.9,52.6,50.2,52.6,51.6,51.9,50.5,50.9,51.7,51.4,51.7,50.8,51.9,51.8,51.9,53];
const GEY = [[3.6,79],[1.8,54],[3.33,74],[2.28,62],[4.53,85],[2.88,55],[4.7,88],[3.6,85],[1.95,51],[4.35,85],[1.83,54],[3.92,84],[4.2,78],[1.75,47],[4.7,83],[2.17,52],[1.75,62],[4.8,84],[1.6,52],[4.25,79],[1.8,51],[1.75,47],[3.45,78],[3.07,69],[4.53,74],[3.6,83],[1.97,55],[4.08,76],[3.85,78],[4.43,79],[4.3,73],[4.47,77],[3.37,66],[4.03,80],[3.83,74],[2.02,52],[1.87,48],[4.83,80],[1.83,59],[4.78,90],[4.35,80],[1.88,58],[4.57,84],[1.75,58],[4.53,73],[3.32,83],[3.83,64],[2.1,53],[4.63,82],[2,59],[4.8,75],[4.72,90],[1.83,54],[4.83,80],[1.73,54],[4.88,83],[3.72,71],[1.67,64],[4.57,77],[4.32,81],[2.23,59],[4.5,84],[1.75,48],[4.8,82],[1.82,60],[4.4,92],[4.17,78],[4.7,78],[2.07,65],[4.7,73],[4.03,82],[1.97,56],[4.5,79],[4,71],[1.98,62],[5.07,76],[2.02,60],[4.57,78],[3.88,76],[3.6,83],[4.13,75],[4.33,82],[4.1,70],[2.63,65],[4.07,73],[4.93,88],[3.95,76],[4.52,80],[2.17,48],[4,86],[2.2,60],[4.33,90],[1.87,50],[4.82,78],[1.83,63],[4.3,72],[4.67,84],[3.75,75],[1.87,51],[4.9,82],[2.48,62],[4.37,88],[2.1,49],[4.5,83],[4.05,81],[1.87,47],[4.7,84],[1.78,52],[4.85,86],[3.68,81],[4.73,75],[2.3,59],[4.9,89],[4.42,79],[1.7,59],[4.63,81],[2.32,50],[4.6,85],[1.82,59],[4.42,87],[2.62,53],[4.07,69],[4.25,77],[1.97,56],[4.6,88],[3.77,81],[1.92,45],[4.5,82],[2.27,55],[4.65,90],[1.87,45],[4.17,83],[2.8,56],[4.33,89],[1.83,46],[4.38,82],[1.88,51],[4.93,86],[2.03,53],[3.73,79],[4.23,81],[2.23,60],[4.53,82],[4.82,77],[4.33,76],[1.98,59],[4.63,80],[2.02,49],[5.1,96],[1.8,53],[5.03,77],[4,77],[2.4,65],[4.6,81],[3.57,71],[4,70],[4.5,81],[4.08,93],[1.8,53],[3.97,89],[2.2,45],[4.15,86],[2,58],[3.83,78],[3.5,66],[4.58,76],[2.37,63],[5,88],[1.93,52],[4.62,93],[1.92,49],[2.08,57],[4.58,77],[3.33,68],[4.17,81],[4.33,81],[4.5,73],[2.42,50],[4,85],[4.17,74],[1.88,55],[4.58,77],[4.25,83],[3.77,83],[2.03,51],[4.43,78],[4.08,84],[1.83,46],[4.42,83],[2.18,55],[4.8,81],[1.83,57],[4.8,76],[4.1,84],[3.97,77],[4.23,81],[3.5,87],[4.37,77],[2.25,51],[4.67,78],[2.1,60],[4.35,82],[4.13,91],[1.87,53],[4.6,78],[1.78,46],[4.37,77],[3.85,84],[1.93,49],[4.5,83],[2.38,71],[4.7,80],[1.87,49],[3.83,75],[3.42,64],[4.23,76],[2.4,53],[4.8,94],[2,55],[4.15,76],[1.87,50],[4.27,82],[1.75,54],[4.48,75],[4,78],[4.12,79],[4.08,78],[4.27,78],[3.92,70],[4.55,79],[4.08,70],[2.42,54],[4.18,86],[2.22,50],[4.45,90],[1.88,54],[1.85,54],[4.28,77],[3.95,79],[2.33,64],[4.15,75],[2.35,47],[4.93,86],[2.9,63],[4.58,85],[3.83,82],[2.08,57],[4.37,82],[2.13,67],[4.35,74],[2.2,54],[4.45,83],[3.57,73],[4.5,73],[4.15,88],[3.82,80],[3.92,71],[4.45,83],[2,56],[4.28,79],[4.77,78],[4.53,84],[1.85,58],[4.25,83],[1.98,43],[2.25,60],[4.75,75],[4.12,81],[2.15,46],[4.42,90],[1.82,46],[4.47,74]];
const IRIS = [[51,35,14,2],[49,30,14,2],[47,32,13,2],[46,31,15,2],[50,36,14,2],[54,39,17,4],[46,34,14,3],[50,34,15,2],[44,29,14,2],[49,31,15,1],[54,37,15,2],[48,34,16,2],[48,30,14,1],[43,30,11,1],[58,40,12,2],[57,44,15,4],[54,39,13,4],[51,35,14,3],[57,38,17,3],[51,38,15,3],[54,34,17,2],[51,37,15,4],[46,36,10,2],[51,33,17,5],[48,34,19,2],[50,30,16,2],[50,34,16,4],[52,35,15,2],[52,34,14,2],[47,32,16,2],[48,31,16,2],[54,34,15,4],[52,41,15,1],[55,42,14,2],[49,31,15,2],[50,32,12,2],[55,35,13,2],[49,36,14,1],[44,30,13,2],[51,34,15,2],[50,35,13,3],[45,23,13,3],[44,32,13,2],[50,35,16,6],[51,38,19,4],[48,30,14,3],[51,38,16,2],[46,32,14,2],[53,37,15,2],[50,33,14,2],[70,32,47,14],[64,32,45,15],[69,31,49,15],[55,23,40,13],[65,28,46,15],[57,28,45,13],[63,33,47,16],[49,24,33,10],[66,29,46,13],[52,27,39,14],[50,20,35,10],[59,30,42,15],[60,22,40,10],[61,29,47,14],[56,29,36,13],[67,31,44,14],[56,30,45,15],[58,27,41,10],[62,22,45,15],[56,25,39,11],[59,32,48,18],[61,28,40,13],[63,25,49,15],[61,28,47,12],[64,29,43,13],[66,30,44,14],[68,28,48,14],[67,30,50,17],[60,29,45,15],[57,26,35,10],[55,24,38,11],[55,24,37,10],[58,27,39,12],[60,27,51,16],[54,30,45,15],[60,34,45,16],[67,31,47,15],[63,23,44,13],[56,30,41,13],[55,25,40,13],[55,26,44,12],[61,30,46,14],[58,26,40,12],[50,23,33,10],[56,27,42,13],[57,30,42,12],[57,29,42,13],[62,29,43,13],[51,25,30,11],[57,28,41,13],[63,33,60,25],[58,27,51,19],[71,30,59,21],[63,29,56,18],[65,30,58,22],[76,30,66,21],[49,25,45,17],[73,29,63,18],[67,25,58,18],[72,36,61,25],[65,32,51,20],[64,27,53,19],[68,30,55,21],[57,25,50,20],[58,28,51,24],[64,32,53,23],[65,30,55,18],[77,38,67,22],[77,26,69,23],[60,22,50,15],[69,32,57,23],[56,28,49,20],[77,28,67,20],[63,27,49,18],[67,33,57,21],[72,32,60,18],[62,28,48,18],[61,30,49,18],[64,28,56,21],[72,30,58,16],[74,28,61,19],[79,38,64,20],[64,28,56,22],[63,28,51,15],[61,26,56,14],[77,30,61,23],[63,34,56,24],[64,31,55,18],[60,30,48,18],[69,31,54,21],[67,31,56,24],[69,31,51,23],[58,27,51,19],[68,32,59,23],[67,33,57,25],[67,30,52,23],[63,25,50,19],[65,30,52,20],[62,34,54,23],[59,30,51,18]];
const CARS = [["Mazda RX4",21,6,160,110,3.9,2.62,16.46],["Mazda RX4 Wag",21,6,160,110,3.9,2.875,17.02],["Datsun 710",22.8,4,108,93,3.85,2.32,18.61],["Hornet 4 Drive",21.4,6,258,110,3.08,3.215,19.44],["Hornet Sportabout",18.7,8,360,175,3.15,3.44,17.02],["Valiant",18.1,6,225,105,2.76,3.46,20.22],["Duster 360",14.3,8,360,245,3.21,3.57,15.84],["Merc 240D",24.4,4,146.7,62,3.69,3.19,20],["Merc 230",22.8,4,140.8,95,3.92,3.15,22.9],["Merc 280",19.2,6,167.6,123,3.92,3.44,18.3],["Merc 280C",17.8,6,167.6,123,3.92,3.44,18.9],["Merc 450SE",16.4,8,275.8,180,3.07,4.07,17.4],["Merc 450SL",17.3,8,275.8,180,3.07,3.73,17.6],["Merc 450SLC",15.2,8,275.8,180,3.07,3.78,18],["Cadillac Fleetwood",10.4,8,472,205,2.93,5.25,17.98],["Lincoln Continental",10.4,8,460,215,3,5.424,17.82],["Chrysler Imperial",14.7,8,440,230,3.23,5.345,17.42],["Fiat 128",32.4,4,78.7,66,4.08,2.2,19.47],["Honda Civic",30.4,4,75.7,52,4.93,1.615,18.52],["Toyota Corolla",33.9,4,71.1,65,4.22,1.835,19.9],["Toyota Corona",21.5,4,120.1,97,3.7,2.465,20.01],["Dodge Challenger",15.5,8,318,150,2.76,3.52,16.87],["AMC Javelin",15.2,8,304,150,3.15,3.435,17.3],["Camaro Z28",13.3,8,350,245,3.73,3.84,15.41],["Pontiac Firebird",19.2,8,400,175,3.08,3.845,17.05],["Fiat X1-9",27.3,4,79,66,4.08,1.935,18.9],["Porsche 914-2",26,4,120.3,91,4.43,2.14,16.7],["Lotus Europa",30.4,4,95.1,113,3.77,1.513,16.9],["Ford Pantera L",15.8,8,351,264,4.22,3.17,14.5],["Ferrari Dino",19.7,6,145,175,3.62,2.77,15.5],["Maserati Bora",15,8,301,335,3.54,3.57,14.6],["Volvo 142E",21.4,4,121,109,4.11,2.78,18.6]];
const MOR = [850,740,900,1070,930,850,950,980,980,880,1000,980,930,650,760,810,1000,1000,960,960,960,940,960,940,880,800,850,880,900,840,830,790,810,880,880,830,800,790,760,800,880,880,880,860,720,720,620,860,970,950,880,910,850,870,840,840,850,840,840,840,890,810,810,820,800,770,760,740,750,760,910,920,890,860,880,720,840,850,850,780,890,840,780,810,760,810,790,810,820,850,870,870,810,740,810,940,950,800,810,870];
const GAL = [[70.5,61.7,1],[68.5,61.7,1],[65.5,61.7,1],[64.5,61.7,1],[64,61.7,1],[67.5,62.2,3],[66.5,62.2,3],[64.5,62.2,1],[70.5,63.2,1],[69.5,63.2,1],[68.5,63.2,7],[67.5,63.2,5],[66.5,63.2,3],[65.5,63.2,9],[64.5,63.2,4],[64,63.2,2],[69.5,64.2,16],[68.5,64.2,11],[67.5,64.2,14],[66.5,64.2,5],[65.5,64.2,5],[64.5,64.2,4],[64,64.2,4],[71.5,65.2,1],[70.5,65.2,1],[69.5,65.2,4],[68.5,65.2,16],[67.5,65.2,15],[66.5,65.2,2],[65.5,65.2,7],[64.5,65.2,1],[64,65.2,1],[71.5,66.2,3],[70.5,66.2,1],[69.5,66.2,17],[68.5,66.2,25],[67.5,66.2,36],[66.5,66.2,17],[65.5,66.2,11],[64.5,66.2,5],[64,66.2,2],[71.5,67.2,4],[70.5,67.2,3],[69.5,67.2,27],[68.5,67.2,31],[67.5,67.2,38],[66.5,67.2,17],[65.5,67.2,11],[64.5,67.2,5],[64,67.2,2],[72.5,68.2,1],[71.5,68.2,3],[70.5,68.2,12],[69.5,68.2,20],[68.5,68.2,34],[67.5,68.2,28],[66.5,68.2,14],[65.5,68.2,7],[64,68.2,1],[72.5,69.2,2],[71.5,69.2,5],[70.5,69.2,18],[69.5,69.2,33],[68.5,69.2,48],[67.5,69.2,38],[66.5,69.2,13],[65.5,69.2,7],[64.5,69.2,2],[64,69.2,1],[72.5,70.2,1],[71.5,70.2,10],[70.5,70.2,14],[69.5,70.2,25],[68.5,70.2,21],[67.5,70.2,19],[66.5,70.2,4],[65.5,70.2,5],[72.5,71.2,2],[71.5,71.2,4],[70.5,71.2,7],[69.5,71.2,20],[68.5,71.2,18],[67.5,71.2,11],[65.5,71.2,2],[73,72.2,1],[72.5,72.2,7],[71.5,72.2,9],[70.5,72.2,4],[69.5,72.2,11],[68.5,72.2,4],[67.5,72.2,4],[65.5,72.2,1],[73,73.2,3],[72.5,73.2,2],[71.5,73.2,2],[70.5,73.2,3],[69.5,73.2,4],[68.5,73.2,3],[72.5,73.7,4],[71.5,73.7,2],[70.5,73.7,3],[69.5,73.7,5]];
const ANS = [[[10,8.04],[8,6.95],[13,7.58],[9,8.81],[11,8.33],[14,9.96],[6,7.24],[4,4.26],[12,10.84],[7,4.82],[5,5.68]],[[10,9.14],[8,8.14],[13,8.74],[9,8.77],[11,9.26],[14,8.1],[6,6.13],[4,3.1],[12,9.13],[7,7.26],[5,4.74]],[[10,7.46],[8,6.77],[13,12.74],[9,7.11],[11,7.81],[14,8.84],[6,6.08],[4,5.39],[12,8.15],[7,6.42],[5,5.73]],[[8,6.58],[8,5.76],[8,7.71],[8,8.84],[8,8.47],[8,7.04],[8,5.25],[19,12.5],[8,5.56],[8,7.91],[8,6.89]]];
const MIN = [[24,54.9,340000,"A",1],[24.5,55,340000,"A",1],[25.5,54.5,340000,"A",1],[26,54.7,320000,"A",1],[27,54.8,300000,"A",1],[28,54.9,280000,"A",1],[28.5,55,240000,"A",1],[29,55.1,210000,"A",1],[30,55.2,180000,"A",1],[30.3,55.3,175000,"A",1],[32,54.8,145000,"A",1],[33.2,54.9,140000,"A",1],[34.4,55.5,127100,"A",1],[35.5,55.4,100000,"A",1],[36,55.5,100000,"A",1],[37.6,55.8,100000,"A",1],[37.7,55.7,100000,"R",1],[37.5,55.7,98000,"R",1],[37,55,97000,"R",1],[36.8,55,96000,"R",1],[35.4,55.3,87000,"R",1],[34.3,55.2,55000,"R",1],[33.3,54.8,37000,"R",1],[32,54.6,24000,"R",1],[30.4,54.4,20000,"R",1],[29.2,54.3,20000,"R",1],[28.5,54.2,20000,"R",1],[28.3,54.3,20000,"R",1],[27.5,54.5,20000,"R",1],[26.8,54.3,12000,"R",1],[26.4,54.4,14000,"R",1],[25,54.4,8000,"R",1],[24.4,54.4,4000,"R",1],[24.2,54.4,4000,"R",1],[24.1,54.4,4000,"R",1],[24,55.1,60000,"A",2],[24.5,55.2,60000,"A",2],[25.5,54.7,60000,"A",2],[26.6,55.7,40000,"A",2],[27.4,55.6,33000,"A",2],[28.7,55.5,33000,"A",2],[28.7,55.5,33000,"R",2],[29.2,54.2,30000,"R",2],[28.5,54.1,30000,"R",2],[28.3,54.2,28000,"R",2],[24,55.2,22000,"A",3],[24.5,55.3,22000,"A",3],[24.6,55.8,6000,"A",3],[24.6,55.8,6000,"R",3],[24.2,54.4,6000,"R",3],[24.1,54.4,6000,"R",3]];
const MTEMP = [[37.6,0],[36,0],[33.2,-9],[32,-21],[29.2,-11],[28.5,-20],[27.2,-24],[26.7,-30],[25.3,-26]];
const NIG = [["Apr",1.4,0,7],["May",6.2,0,4.6],["Jun",4.7,0,2.5],["Jul",150,0,9.6],["Aug",328.5,0.4,11.9],["Sep",312.2,32.1,27.7],["Oct",197,51.7,50.1],["Nov",340.6,115.8,42.8],["Dec",631.5,41.7,48],["Jan",1022.8,30.7,120],["Feb",822.8,16.3,140.1],["Mar",480.3,12.8,68.6],["Apr",177.5,17.9,21.2],["May",171.8,16.6,12.5],["Jun",247.6,64.5,9.6],["Jul",107.5,37.7,9.3],["Aug",129.9,44.1,6.7],["Sep",47.5,69.4,5],["Oct",32.8,13.6,4.6],["Nov",56.4,10.5,10.1],["Dec",25.3,5,7.8],["Jan",11.4,0.5,13],["Feb",6.6,0,5.2],["Mar",3.9,0,9.1]];
// ---- helpers -----------------------------------------------------------------------------------
const { PI, sin, cos, min, max, abs, floor, ceil, sqrt, exp, log, log10, round, atan2, hypot, pow } = Math;
const TAU = 2 * PI;
const cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const ez = (x) => ((x = cl(x)) < 0.5 ? 4 * x * x * x : 1 - 4 * (1 - x) ** 3);
const sg = (t, a, b) => ez((t - a) / (b - a));
const lin = (t, a, b) => cl((t - a) / (b - a));
const lp = (a, b, k) => a + (b - a) * k;
const rng = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
const sum = (a) => a.reduce((x, y) => x + y, 0);
const avg = (a) => sum(a) / a.length;
const sdev = (a) => { const m = avg(a); return sqrt(sum(a.map((x) => (x - m) ** 2)) / (a.length - 1)); };
const asc = (a) => [...a].sort((x, y) => x - y);
const qt = (a, q) => { const k = (a.length - 1) * q, i = floor(k); return i + 1 < a.length ? lp(a[i], a[i + 1], k - i) : a[i]; };
const gauss = (r) => sqrt(-2 * log(1 - r())) * cos(TAU * r());
const npdf = (x, m = 0, s = 1) => exp(-((x - m) ** 2) / (2 * s * s)) / (s * 2.5066282746);
const erf = (x) => { const t = 1 / (1 + 0.3275911 * abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * exp(-x * x); return x < 0 ? -y : y; };
const ncdf = (x) => 0.5 * (1 + erf(x / 1.41421356));
const nq = (p) => { let a = -6, b = 6; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (ncdf(m) < p) a = m; else b = m; } return (a + b) / 2; };
const fit = (ps) => { const mx = avg(ps.map((p) => p[0])), my = avg(ps.map((p) => p[1])); let a = 0, b = 0, c = 0; for (const [x, y] of ps) { a += (x - mx) * (y - my); b += (x - mx) ** 2; c += (y - my) ** 2; } const m = a / b; return { m, b: my - m * mx, r: a / sqrt(b * c), mx, my }; };
const kde = (a, h) => (x) => { let v = 0; for (const q of a) v += npdf(x, q, h); return v / a.length; };
const fs = (s) => cl(min(s.w / 26, s.h / 20), 9, 15);
const T = (g, s, str, x, y, o = {}) => {
  g.font = `${o.it ? "italic " : ""}${o.b ? "600 " : ""}${(o.k || 1) * fs(s) < 9 ? 9 : (o.k || 1) * fs(s)}px ${o.serif ? s.font.serif : s.font.mono}`;
  g.textAlign = o.al || "center"; g.textBaseline = o.bl || "middle"; g.fillStyle = o.col || s.c.muted;
  if (o.a !== undefined) g.globalAlpha = cl(o.a);
  g.fillText(str, x, y);
  if (o.a !== undefined) g.globalAlpha = 1;
};
const L = (g, x1, y1, x2, y2, col, lw = 1, dash) => { g.strokeStyle = col; g.lineWidth = lw; if (dash) g.setLineDash(dash); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); if (dash) g.setLineDash([]); };
const D = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, max(0, r), 0, TAU); g.fill(); };
const O = (g, x, y, r, col, lw = 1) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(x, y, max(0, r), 0, TAU); g.stroke(); };
const R = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
const path = (g, ps, shut) => { g.beginPath(); for (let i = 0; i < ps.length; i++) i ? g.lineTo(ps[i][0], ps[i][1]) : g.moveTo(ps[i][0], ps[i][1]); if (shut) g.closePath(); };
const S = (g, ps, col, lw = 1.5, shut) => { if (ps.length < 2) return; path(g, ps, shut); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = "round"; g.stroke(); };
const F = (g, ps, col) => { if (ps.length < 3) return; path(g, ps, true); g.fillStyle = col; g.fill(); };
// First k of a polyline, with an interpolated head.
const cut = (ps, k) => { const u = cl(k) * (ps.length - 1), i = floor(u), o = ps.slice(0, i + 1); if (i + 1 < ps.length) o.push([lp(ps[i][0], ps[i + 1][0], u - i), lp(ps[i][1], ps[i + 1][1], u - i)]); return o; };
const cap = (g, s, str, a = 1, col) => T(g, s, str, fs(s) * 1.1, fs(s) * 1.15, { al: "left", serif: 1, it: 1, k: 1.12, a, col: col || s.c.ink });
const capR = (g, s, str, a = 1, col) => T(g, s, str, s.w - fs(s) * 1.1, fs(s) * 1.15, { al: "right", a, col: col || s.c.muted });
// Plot area; margins in units of the font size.
const mk = (s, x0, x1, y0, y1, m = {}) => {
  const f = fs(s), l = f * (m.l ?? 3), r = s.w - f * (m.r ?? 1.4), t = f * (m.t ?? 2.6), b = s.h - f * (m.b ?? 2.2);
  return { f, l, r, t, b, w: r - l, h: b - t, X: (x) => l + ((x - x0) / (x1 - x0)) * (r - l), Y: (y) => b - ((y - y0) / (y1 - y0)) * (b - t) };
};
const ax = (g, s, p, xt, yt, o = {}) => {
  const fx = o.fx || String, fy = o.fy || String;
  for (const y of yt || []) { if (!o.nogrid) L(g, p.l, p.Y(y), p.r, p.Y(y), s.c.line, 1); T(g, s, fy(y), p.l - p.f * 0.5, p.Y(y), { al: "right", col: s.c.faint, k: 0.92 }); }
  L(g, p.l, p.b, p.r, p.b, s.c.faint, 1);
  for (const x of xt || []) { L(g, p.X(x), p.b, p.X(x), p.b + p.f * 0.3, s.c.faint, 1); T(g, s, fx(x), p.X(x), p.b + p.f * 1.1, { col: s.c.faint, k: 0.92 }); }
};
// Marching squares over f[i + j * nx]; returns segments in grid units.
const iso = (f, nx, ny, v) => {
  const o = [];
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = f[i + j * nx] - v, b = f[i + 1 + j * nx] - v, c = f[i + 1 + (j + 1) * nx] - v, d = f[i + (j + 1) * nx] - v, e = [];
    if (a > 0 !== b > 0) e.push(i + a / (a - b), j);
    if (b > 0 !== c > 0) e.push(i + 1, j + b / (b - c));
    if (c > 0 !== d > 0) e.push(i + d / (d - c), j + 1);
    if (d > 0 !== a > 0) e.push(i, j + a / (a - d));
    if (e.length >= 4) o.push([e[0], e[1], e[2], e[3]]);
    if (e.length === 8) o.push([e[4], e[5], e[6], e[7]]);
  }
  return o;
};
const segs = (g, ss, X, Y, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (const q of ss) { g.moveTo(X(q[0]), Y(q[1])); g.lineTo(X(q[2]), Y(q[3])); } g.stroke(); };
const items = [];
const G1 = "Lines and areas";
const layers = (r, n, m) => rng(n, () => { const v = Array(m).fill(0.35); for (let k = 0; k < 4; k++) { const c = r() * m, w = 3 + r() * 6, h = 0.4 + r() * 1.6; for (let i = 0; i < m; i++) v[i] += h * exp(-(((i - c) / w) ** 2)); } return v; });
const seasonAvg = rng(12, (m) => avg(rng(20, (y) => NOT[y * 12 + m])));
const MON = "JFMAMJJASOND".split("");

items.push({
  name: "Carbon dioxide line draws itself", group: G1, note: "Yearly mean CO2 at Mauna Loa since 1959 (NOAA), drawn by a pen that carries the current value.",
  src: "https://gml.noaa.gov/ccgg/trends/data.html",
  draw(g, t, s) {
    const u = t % 9, p = mk(s, 1959, 2025, 300, 440, { r: 3 });
    ax(g, s, p, [1960, 1980, 2000, 2020], [320, 360, 400]);
    const h = cut(CO2.map((v, i) => [p.X(1959 + i), p.Y(v)]), 0.02 + 0.98 * sg(u, 0, 6)), e = h[h.length - 1];
    S(g, h, s.c.accent, 2); D(g, e[0], e[1], 3.5, s.c.accent);
    cap(g, s, "CO2, parts per million");
    T(g, s, CO2[h.length - 2 < 0 ? 0 : min(CO2.length - 1, h.length - 1)].toFixed(0), e[0], e[1] - p.f * 1.1, { col: s.c.ink, b: 1 });
  },
}, {
  name: "Axis that rescales as data grows", group: G1, note: "Growth of 30 percent a step: the axis keeps zooming out, so the same curve always looks the same.",
  draw(g, t, s) {
    const n = 2 + (t % 14) * 2, p0 = 1.3 ** n * 1.15, p = mk(s, 0, n, 0, p0, { l: 4 });
    const d = 10 ** floor(log10(p0));
    for (const q of [d / 5, d]) for (let v = q; v < p0; v += q) {
      const a = cl((q / p0) * 9 - 0.8); if (a <= 0) continue;
      g.globalAlpha = a; L(g, p.l, p.Y(v), p.r, p.Y(v), s.c.line); g.globalAlpha = 1;
      if (p.Y(v) > p.t) T(g, s, v >= 1000 ? +(v / 1000).toFixed(1) + "k" : +v.toFixed(1), p.l - 5, p.Y(v), { al: "right", a: a * 1.2, k: 0.92, col: s.c.faint });
    }
    const ps = rng(61, (i) => [p.X((n * i) / 60), p.Y(1.3 ** ((n * i) / 60))]);
    F(g, [...ps, [p.r, p.b], [p.l, p.b]], s.a(s.c.accent, 0.1)); S(g, ps, s.c.accent, 2);
    L(g, p.l, p.b, p.r, p.b, s.c.faint); D(g, p.r, p.Y(1.3 ** n), 3.5, s.c.accent);
    cap(g, s, "step " + floor(n)); capR(g, s, (1.3 ** n).toFixed(1));
  },
}, {
  name: "Linear axis turns logarithmic", group: G1, note: "Exponential growth becomes a straight line when the axis changes from linear to logarithmic; a power law does not.",
  draw(g, t, s) {
    const u = t % 10, k = sg(u, 1.5, 4) - sg(u, 7.5, 9.8), M = 4096, p = mk(s, 0, 12, 0, 1, { l: 3.6, r: 3 });
    const Y = (v) => p.Y(lp(v / M, log(max(v, 1)) / log(M), k));
    for (const v of [1, 10, 100, 1000, 2000, 3000, 4000]) {
      const a = v <= 100 ? k : v === 1000 ? 1 : 1 - k * (v === 4000 ? 0 : 1);
      if (a > 0.02) { g.globalAlpha = a; L(g, p.l, Y(v), p.r, Y(v), s.c.line); T(g, s, v, p.l - 5, Y(v), { al: "right", k: 0.92, col: s.c.faint, a }); }
    }
    L(g, p.l, p.b, p.r, p.b, s.c.faint);
    [[(x) => 2 ** x, "2ⁿ", 0], [(x) => x * x * x, "n³", 1], [(x) => 40 * x, "40n", 3]].forEach(([f, n, c]) => {
      const ps = rng(80, (i) => [p.X((i / 79) * 12), Y(f((i / 79) * 12))]); S(g, ps, s.p[c], 2);
      T(g, s, n, p.r + 4, ps[79][1], { al: "left", col: s.p[c] });
    });
    cap(g, s, k > 0.5 ? "log scale" : "linear scale");
  },
}, {
  name: "Area under a curve becomes a new curve", group: G1, note: "The shaded area on top is the height of the curve below: an integral as a running total.",
  init(s) { const f = (x) => 1.1 + sin(x * 1.3) * 0.9 - 0.12 * x; s.st.f = rng(161, (i) => f(i / 20)); let a = 0; s.st.F = s.st.f.map((v) => (a += v / 20)); },
  draw(g, t, s) {
    const u = t % 9, k = 0.03 + 0.97 * sg(u, 0.2, 7), n = max(2, round(160 * k)), hh = s.h / 2, st = s.st;
    const p = mk(s, 0, 160, -0.8, 2.2, { l: 2, b: (s.h - hh) / fs(s) + 0.6 }), q = mk(s, 0, 160, 0, max(...st.F) * 1.1, { l: 2, b: 1.2, t: hh / fs(s) + 1.2 });
    const a = st.f.map((v, i) => [p.X(i), p.Y(v)]), b = st.F.map((v, i) => [q.X(i), q.Y(v)]);
    g.save(); g.beginPath(); g.rect(p.l, 0, a[n][0] - p.l, p.Y(0)); g.clip(); F(g, [...a, [p.r, p.Y(0)], [p.l, p.Y(0)]], s.a(s.p[0], 0.25)); g.restore();
    g.save(); g.beginPath(); g.rect(p.l, p.Y(0), a[n][0] - p.l, s.h); g.clip(); F(g, [[p.l, p.Y(0)], ...a.map((c) => [c[0], max(c[1], p.Y(0))]), [p.r, p.Y(0)]], s.a(s.p[1], 0.3)); g.restore();
    L(g, p.l, p.Y(0), p.r, p.Y(0), s.c.faint); S(g, a, s.c.ink, 1.5);
    L(g, q.l, q.b, q.r, q.b, s.c.faint); S(g, b, s.c.line, 1); S(g, b.slice(0, n + 1), s.c.accent, 2.2);
    L(g, a[n][0], a[n][1], a[n][0], b[n][1], s.c.faint, 1, [2, 3]); D(g, a[n][0], a[n][1], 3, s.c.ink); D(g, b[n][0], b[n][1], 3.5, s.c.accent);
    cap(g, s, "f"); T(g, s, "area so far " + st.F[n].toFixed(2), q.l, q.t - p.f * 0.2, { al: "left", col: s.c.accent });
  },
}, {
  name: "Stacked areas become a stream", group: G1, note: "The same layers on a flat baseline, then on the wiggle-reducing baseline of a streamgraph. Made-up data.",
  src: "https://leebyron.com/streamgraph/",
  init(s) {
    const n = 6, m = 48, v = layers(s.rnd, n, m), tot = rng(m, (i) => sum(v.map((l) => l[i])));
    const b = [0]; // baseline that minimizes the weighted wiggle (Byron and Wattenberg)
    for (let i = 1; i < m; i++) { let a = 0, c = 0; for (let k = 0; k < n; k++) { let d = (v[k][i] - v[k][i - 1]) / 2; for (let j = 0; j < k; j++) d += v[j][i] - v[j][i - 1]; a += d * v[k][i]; c += v[k][i]; } b.push(b[i - 1] - a / c); }
    s.st = { v, m, n, tot, b, lo: min(...b), hi: max(...b.map((x, i) => x + tot[i])) };
  },
  draw(g, t, s) {
    const { v, m, n, tot, b, lo, hi } = s.st, u = t % 10, k = sg(u, 1.6, 4.2) - sg(u, 7.6, 9.8), H = max(...tot), p = mk(s, 0, m - 1, 0, 1, { l: 1, r: 1, b: 1 });
    const acc = b.map((x) => lp(0, (x - lo) , k)), sc = lp(H, hi - lo, k);
    for (let j = 0; j < n; j++) { const a = acc.map((y, i) => [p.X(i), p.Y(y / sc)]); v[j].forEach((x, i) => (acc[i] += x)); const c = acc.map((y, i) => [p.X(i), p.Y(y / sc)]); F(g, [...a, ...c.reverse()], s.a(s.p[j], 0.78)); S(g, c, s.c.panel, 1); }
    g.globalAlpha = 1 - k; L(g, p.l, p.b, p.r, p.b, s.c.faint); g.globalAlpha = 1;
    cap(g, s, k > 0.5 ? "stream" : "stacked");
  },
}, {
  name: "Stacked areas become shares", group: G1, note: "Totals disappear and each layer becomes its percent of the whole. Made-up data.",
  init(s) { s.st.v = layers(s.rnd, 4, 40); s.st.t = rng(40, (i) => sum(s.st.v.map((l) => l[i]))); },
  draw(g, t, s) {
    const { v, t: tt } = s.st, u = t % 9, k = sg(u, 1.5, 3.8) - sg(u, 6.8, 8.8), H = max(...tt), p = mk(s, 0, 39, 0, 1);
    const acc = Array(40).fill(0);
    v.forEach((l, j) => { const a = acc.map((y, i) => [p.X(i), p.Y(y)]); l.forEach((x, i) => (acc[i] += x / lp(H, tt[i], k))); const c = acc.map((y, i) => [p.X(i), p.Y(y)]); S(g, c, s.p[j], 1.5); F(g, [...a, ...c.reverse()], s.a(s.p[j], 0.45)); });
    L(g, p.l, p.b, p.r, p.b, s.c.faint);
    for (const q of [0, 0.5, 1]) { T(g, s, q * 100 + "%", p.l - 4, p.Y(q), { al: "right", a: k, col: s.c.faint, k: 0.92 }); T(g, s, (q * H).toFixed(0), p.l - 4, p.Y(q), { al: "right", a: 1 - 2 * k, col: s.c.faint, k: 0.92 }); }
    cap(g, s, k > 0.5 ? "percent of the total" : "amounts");
  },
}, {
  name: "Horizon chart folds up", group: G1, note: "Global temperature anomaly since 1880 (NASA GISTEMP v3): negatives flip up, then bands of 0.3 °C fold onto each other.",
  src: "https://data.giss.nasa.gov/gistemp/",
  draw(g, t, s) {
    const u = t % 12, k1 = sg(u, 1.5, 3), k2 = sg(u, 4, 6.4), n = GIS.length, bh = 30, f = fs(s), l = f * 1.2, w = s.w - 2 * l, out = 1 - sg(u, 11.2, 11.9);
    const top = f * 3.2, full = s.h - top - f * 2.2, unit = full / 150, base = top + unit * 100, band = bh * unit;
    const lift = k2, y0 = lp(base, top + full * 0.78, k2), sc = lp(1, 3, k2);
    g.globalAlpha = 0.15 + 0.85 * out;
    for (let q = 0; q < 4; q++) for (const sign of [1, -1]) {
      const col = sign > 0 ? s.p[1] : s.p[3], shift = q * band * lift * sc;
      g.beginPath(); g.moveTo(l, y0);
      const pts = GIS.map((v, i) => { const m = cl(v * sign - q * bh, 0, bh) + (v * sign > q * bh ? q * bh : 0); return [l + (i / (n - 1)) * w, m]; });
      const flip = sign > 0 ? 1 : lp(-1, 1, k1), lo = q * bh;
      const up = pts.map(([x, m]) => [x, y0 - (max(m, lo) * unit * sc) * flip + shift * flip]), dn = pts.map(([x]) => [x, y0 - lo * unit * sc * flip + shift * flip]).reverse();
      F(g, [...up, ...dn], s.a(col, lp(0.25 + q * 0.2, 0.3, k2)));
    }
    g.globalAlpha = 1; L(g, l, y0, l + w, y0, s.c.faint);
    [1880, 1950, 2018].forEach((y) => T(g, s, y, l + ((y - 1880) / 138) * w, y0 + f * 1.2 , { al: y === 1880 ? "left" : y === 2018 ? "right" : "center", col: s.c.faint, k: 0.92, a: k2 }));
    cap(g, s, u < 1.5 ? "warmer and colder than 1951-1980" : u < 4 ? "cold years flip up" : "bands fold down");
  },
}, {
  name: "Shaded gap between two lines", group: G1, note: "The color of the gap says which line is ahead, so crossings are easy to see. Made-up data.",
  draw(g, t, s) {
    const u = t % 8, k = 0.05 + 0.95 * sg(u, 0, 5.5), p = mk(s, 0, 60, 0, 10, { l: 1.2, r: 1.2 });
    const a = rng(121, (i) => [p.X(i / 2), p.Y(5 + 2.6 * sin(i / 17) + sin(i / 6) * 0.5)]), b = rng(121, (i) => [p.X(i / 2), p.Y(5 + 2.2 * cos(i / 23 + 0.5) + 0.4 * sin(i / 5))]);
    const n = max(2, floor(120 * k));
    for (let i = 0, j; i < n; i = j) { const up = a[i][1] < b[i][1]; j = i + 1; while (j < n && a[j][1] < b[j][1] === up) j++; F(g, [...a.slice(i, j + 1), ...b.slice(i, j + 1).reverse()], s.a(up ? s.p[0] : s.p[1], 0.28)); }
    S(g, a.slice(0, n + 1), s.p[0], 2); S(g, b.slice(0, n + 1), s.p[1], 2); L(g, p.l, p.b, p.r, p.b, s.c.faint);
    D(g, ...a[n], 3, s.p[0]); D(g, ...b[n], 3, s.p[1]);
    cap(g, s, a[n][1] < b[n][1] ? "green is ahead" : "orange is ahead", 1, a[n][1] < b[n][1] ? s.p[0] : s.p[1]);
  },
}, {
  name: "Step line of a waiting line", group: G1, note: "Queue length as a step chart, simulated: random arrivals at rate 0.8 and one server with rate 1.",
  init(s) { let x = 0, q = 0; const e = [[0, 0]]; while (x < 220) { const r = q ? 1.8 : 0.8; x += -log(1 - s.rnd()) / r; q += !q || s.rnd() < 0.8 / 1.8 ? 1 : -1; e.push([x, q]); } s.st.e = e; s.st.m = max(6, ...e.map((v) => v[1])); },
  draw(g, t, s) {
    const now = 8 + ((t * 5) % 190), p = mk(s, now - 40, now, 0, s.st.m + 1, { r: 4 }); ax(g, s, p, null, rng(floor(s.st.m / 3) + 1, (i) => i * 3));
    const ps = []; let q = 0; for (const [x, v] of s.st.e) { if (x > now) break; if (x < now - 40) { q = v; continue; } if (!ps.length) ps.push([p.l, p.Y(q)]); ps.push([p.X(x), p.Y(q)], [p.X(x), p.Y(v)]); q = v; }
    ps.push([p.r, p.Y(q)]); if (ps.length < 2) ps.unshift([p.l, p.Y(q)]);
    F(g, [...ps, [p.r, p.b], [ps[0][0], p.b]], s.a(s.c.accent, 0.1)); S(g, ps, s.c.accent, 1.8);
    for (let i = 0; i < q; i++) R(g, p.r + p.f * 1, p.b - (i + 1) * (p.h / (s.st.m + 1)) + 1, p.f * 1.6, p.h / (s.st.m + 1) - 2, s.a(s.p[1], 0.75));
    cap(g, s, q + (q === 1 ? " person waits" : " people wait"));
  },
}, {
  name: "Two time series become a connected scatter", group: G1, note: "Predators and prey (Lotka-Volterra, integrated): time leaves the x axis and the waves close into a loop.",
  init(s) { let x = 1, y = 0.5; const o = [], h = 0.01; const f = (a, b) => [a * (1 - b), b * (a - 1) * 0.9]; for (let i = 0; i < 1500; i++) { if (i % 10 === 0) o.push([i / 1500, x, y]); const [a, b] = f(x, y), [c, d] = f(x + h * a / 2, y + h * b / 2); x += h * c; y += h * d; } s.st.o = o; },
  draw(g, t, s) {
    const u = t % 11, k = sg(u, 2, 4.5) - sg(u, 8.8, 10.8), p = mk(s, 0, 1, 0, 2.2, { l: 1.6 }), o = s.st.o;
    const y = o.map((v) => [lp(p.X(v[0]), p.X(v[1] / 2.2), k), p.Y(v[2])]), x = o.map((v) => [p.X(v[0]), p.Y(v[1])]);
    g.globalAlpha = 1 - k; S(g, x, s.p[2], 1.6); g.globalAlpha = 1; S(g, y, s.p[0], 2);
    L(g, p.l, p.b, p.r, p.b, s.c.faint); L(g, p.l, p.t, p.l, p.b, s.c.faint);
    const i = floor((t * 18) % o.length); D(g, ...y[i], 4, s.p[0]); if (k < 0.5) D(g, ...x[i], 3.4, s.p[2]);
    T(g, s, "time", p.r, p.b + p.f, { al: "right", a: 1 - 2 * k }); T(g, s, "prey", p.r, p.b + p.f, { al: "right", a: 2 * k - 1, col: s.p[2] }); T(g, s, "predators", p.l + 5, p.t, { al: "left", col: s.p[0] });
    cap(g, s, k > 0.5 ? "one against the other" : "both against time");
  },
}, {
  name: "Slope chart of two groups", group: G1, note: "Death rates per 1000 in Virginia, 1940, rural men on the left and urban men on the right (Molyneaux and others).",
  draw(g, t, s) {
    const u = t % 8, a = [11.7, 18.1, 26.9, 41, 66], b = [15.4, 24.3, 37, 54.6, 71.1], n = ["50-54", "55-59", "60-64", "65-69", "70-74"], p = mk(s, 0, 1, 5, 76, { l: 8.4, r: 4, t: 3.4, b: 1.4 });
    L(g, p.l, p.t, p.l, p.b, s.c.line); L(g, p.r, p.t, p.r, p.b, s.c.line);
    T(g, s, "rural", p.l, p.t - p.f, {}); T(g, s, "urban", p.r, p.t - p.f, {});
    a.forEach((v, i) => { const k = sg(u, 0.2 + i * 0.35, 1.8 + i * 0.35), y = lp(p.Y(v), p.Y(b[i]), k), x = lp(p.l, p.r, k), c = i === 3 ? s.p[1] : s.c.accent;
      L(g, p.l, p.Y(v), x, y, s.a(c, i === 3 ? 1 : 0.6), i === 3 ? 2.4 : 1.6); D(g, p.l, p.Y(v), 3, c); D(g, x, y, 3, c);
      T(g, s, n[i] + "  " + v, p.l - p.f * 0.7, p.Y(v), { al: "right", col: i === 3 ? c : s.c.muted }); T(g, s, b[i], p.r + p.f * 0.7, p.Y(b[i]), { al: "left", a: k * 2 - 1, col: i === 3 ? c : s.c.muted }); });
  },
}, {
  name: "Bump chart of changing ranks", group: G1, note: "Only the order counts, so lines cross exactly when two ranks swap. Made-up data.",
  init(s) { const n = 6, m = 8, v = rng(n, () => s.rnd() * 4), o = []; for (let j = 0; j < m; j++) { const r = rng(n).sort((a, b) => v[b] - v[a]), k = []; r.forEach((id, i) => (k[id] = i)); o.push(k); for (let i = 0; i < n; i++) v[i] += (s.rnd() - 0.5) * 3; } s.st = { o, n, m }; },
  draw(g, t, s) {
    const { o, n, m } = s.st, u = t % 9, k = (0.06 + 0.94 * lin(u, 0, 6)) * (m - 1), p = mk(s, 0, m - 1, n - 0.6, -0.4, { l: 2.6, r: 2.6, t: 1.2, b: 1.2 }), rr = min(p.h / n * 0.34, p.f * 0.95);
    for (let id = n - 1; id >= 0; id--) {
      const ps = []; let y = 0; for (let x = 0; x <= k; x += 0.05) { const i = min(m - 2, floor(x)), f = x - i, e = f * f * (3 - 2 * f); y = lp(o[i][id], o[i + 1][id], e); ps.push([p.X(x), p.Y(y)]); }
      S(g, ps, s.a(s.p[id], 0.85), max(2, p.h / n * 0.13));
      for (let j = 0; j <= k; j++) D(g, p.X(j), p.Y(o[j][id]), p.h / n * 0.13, s.p[id]);
      D(g, ps[ps.length - 1][0], p.Y(y), rr, s.p[id]); T(g, s, String.fromCharCode(65 + id), ps[ps.length - 1][0], p.Y(y), { col: s.c.panel, b: 1 });
    }
    for (let i = 0; i < n; i++) T(g, s, i + 1, p.l - p.f * 1.6, p.Y(i), { col: s.c.faint });
  },
}, {
  name: "Sparklines in a column", group: G1, note: "Six real series as word-sized lines, each on its own scale, with the last value beside it.",
  init(s) { s.st.r = [["CO2, ppm", CO2], ["warming, °C", GIS.map((v) => v / 100)], ["sunspots", SUN], ["Nile flow", NILE], ["lynx furs", LYNX], ["air travel", AIR]]; },
  draw(g, t, s) {
    const u = t % 9, f = fs(s), n = 6, h = (s.h - f * 1.6) / n;
    s.st.r.forEach(([name, v], i) => {
      const y = f * 0.8 + h * i, k = sg(u, i * 0.25, 3 + i * 0.35), a = min(...v), b = max(...v), x0 = f * 9.2, x1 = s.w - f * 5;
      const ps = cut(v.map((q, j) => [lp(x0, x1, j / (v.length - 1)), y + h * 0.82 - ((q - a) / (b - a)) * h * 0.64]), 0.02 + 0.98 * k), e = ps[ps.length - 1];
      if (i) L(g, f, y, s.w - f, y, s.c.line); T(g, s, name, f, y + h / 2, { al: "left", serif: 1, col: s.c.ink, k: 1.1 });
      S(g, ps, s.c.muted, 1); D(g, e[0], e[1], 2.4, s.p[1]); T(g, s, v[min(v.length - 1, max(0, ps.length - 1))], s.w - f, y + h / 2, { al: "right", col: s.p[1] });
    });
  },
}, {
  name: "Moving average widens", group: G1, note: "Yearly flow of the Nile, 1871 to 1970, under a centered average whose window grows from 1 to 31 years.",
  draw(g, t, s) {
    const u = t % 10, w = (sg(u, 1, 5) - sg(u, 8, 9.8)) * 15, p = mk(s, 0, 99, 400, 1400, { l: 3.6 });
    ax(g, s, p, [9, 49, 89], [500, 900, 1300], { fx: (x) => 1871 + x });
    NILE.forEach((v, i) => D(g, p.X(i), p.Y(v), 1.6, s.a(s.c.muted, 0.55)));
    S(g, NILE.map((_, i) => { let a = 0, c = 0; for (let j = max(0, i - 16); j <= min(99, i + 16); j++) { const q = cl(w + 0.5 - abs(i - j) + 0.5); a += q * NILE[j]; c += q; } return [p.X(i), p.Y(a / c)]; }), s.c.accent, 2);
    const cx = 50, y = p.t + p.f * 0.4; L(g, p.X(cx - w), y, p.X(cx + w), y, s.p[1], 3); cap(g, s, `window of ${2 * round(w) + 1} year${round(w) ? "s" : ""}`);
  },
}, {
  name: "Index chart with a moving base year", group: G1, note: "All lines equal 100 at the base date; move the date and the story changes. Made-up data, drag it with the pointer.",
  init(s) { s.st.v = rng(5, (j) => { let x = 3 + s.rnd(); const d = (j - 1.5) * 0.004; return rng(80, () => (x += d + gauss(s.rnd) * 0.035)); }); s.st.b = 0; },
  draw(g, t, s) {
    const p = mk(s, 0, 79, -1.15, 1.15), tb = s.mx !== null ? cl((s.mx - p.l) / p.w) * 79 : 40 - 34 * cos((t * TAU) / 14); s.st.b += (tb - s.st.b) * 0.12;
    const b = s.st.b, i = min(78, floor(b)), f = b - i;
    for (const v of [50, 100, 200]) { const y = p.Y(log(v / 100)); L(g, p.l, y, p.r, y, v === 100 ? s.c.faint : s.c.line); T(g, s, v, p.l - 5, y, { al: "right", col: s.c.faint, k: 0.92 }); }
    s.st.v.forEach((v, j) => { const o = lp(v[i], v[i + 1], f); S(g, v.map((x, q) => [p.X(q), p.Y(x - o)]), s.p[j], 1.7); });
    L(g, p.X(b), p.t, p.X(b), p.b, s.c.ink, 1); D(g, p.X(b), p.Y(0), 4, s.c.ink); T(g, s, "base", p.X(b), p.b + p.f, { col: s.c.ink });
    cap(g, s, "base = 100");
  },
}, {
  name: "Daily bars add up to a total line", group: G1, note: "Each bar flies up and stacks on the running total: a cumulative chart explained. Made-up data.",
  init(s) { s.st.v = rng(14, () => 2 + floor(s.rnd() * 8)); },
  draw(g, t, s) {
    const v = s.st.v, u = (t % 11) * 1.6, tot = sum(v), p = mk(s, -0.6, 13.6, 0, tot * 1.05, { l: 1.4 }); let c = 0; const ps = [[p.X(-0.6), p.b]];
    L(g, p.l, p.b, p.r, p.b, s.c.faint);
    v.forEach((q, i) => { const k = sg(u, 0.5 + i, 1.7 + i), h = p.b - p.Y(q), w = p.w / 14 * 0.66, x = p.X(i) - w / 2; R(g, x, p.b - h, w, h, s.a(s.c.accent, 0.35)); if (k > 0) { R(g, x, lp(p.b - h, p.Y(c + q), k), w, h, s.a(s.p[1], 0.75)); if (k > 0.98) ps.push([p.X(i) + w / 2, p.Y(c + q)]); } if (k > 0.98) c += q; });
    S(g, ps, s.p[1], 1.4); cap(g, s, "total " + c);
  },
}, {
  name: "Candlesticks form from ticks", group: G1, note: "Each candle keeps four numbers of a price path: open, high, low and close. The path is a random walk.",
  init(s) { let x = 0; const v = [0]; for (let i = 1; i < 15 * 40; i++) v.push((x += gauss(s.rnd) * 0.35 - x * 0.004)); s.st.v = v; s.st.a = min(...v) - 0.5; s.st.b = max(...v) + 0.5; },
  draw(g, t, s) {
    const u = t % 12, n = max(2, floor(cl(0.02 + u / 10) * 600)), v = s.st.v, p = mk(s, 0, 600, s.st.a, s.st.b, { l: 1.2, r: 1.2 }), w = p.w / 15;
    for (let i = 0; i * 40 < n; i++) { const q = v.slice(i * 40, min(n, (i + 1) * 40)), o = q[0], c = q[q.length - 1], col = c >= o ? s.p[0] : s.p[1], x = p.X(i * 40 + 20);
      L(g, x, p.Y(max(...q)), x, p.Y(min(...q)), col, 1.2); const y = p.Y(max(o, c)); if (c >= o) { R(g, x - w * 0.32, y, w * 0.64, max(1.5, p.Y(min(o, c)) - y), s.c.panel); g.strokeStyle = col; g.lineWidth = 1.4; g.strokeRect(x - w * 0.32, y, w * 0.64, max(1.5, p.Y(min(o, c)) - y)); } else R(g, x - w * 0.32, y, w * 0.64, max(1.5, p.Y(min(o, c)) - y), col); }
    const st = floor((n - 1) / 40) * 40; S(g, v.slice(st, n).map((q, i) => [p.X(st + i), p.Y(q)]), s.a(s.c.ink, 0.55), 1);
    cap(g, s, "open  high  low  close");
  },
}, {
  name: "Season cycle plot", group: G1, note: "240 months of temperature in Nottingham (1920-1939) regroup by month: the season stays, the trend inside each month appears.",
  draw(g, t, s) {
    const u = t % 11, k = (i) => sg(u, 1.5 + (i % 12) * 0.12, 4 + (i % 12) * 0.12) - sg(u, 8.6, 10.6), p = mk(s, 0, 240, 28, 70);
    ax(g, s, p, null, [30, 50, 70], { fy: (v) => v + "°" });
    const pos = NOT.map((v, i) => [lp(p.X(i + 0.5), p.X((i % 12) * 20 + 2 + floor(i / 12) * 0.82), k(i)), p.Y(v)]), a = k(6);
    g.globalAlpha = 1 - a; S(g, pos, s.a(s.c.accent, 0.7), 1); g.globalAlpha = 1;
    for (let m = 0; m < 12; m++) { g.globalAlpha = a; S(g, rng(20, (y) => pos[y * 12 + m]), s.c.accent, 1.2); L(g, p.X(m * 20 + 2), p.Y(seasonAvg[m]), p.X(m * 20 + 18), p.Y(seasonAvg[m]), s.p[1], 2); g.globalAlpha = 1; T(g, s, MON[m], p.X(m * 20 + 10), p.b + p.f, { a, col: s.c.faint }); }
    if (a < 0.9) pos.forEach((q) => D(g, q[0], q[1], 1.3, s.c.accent)); cap(g, s, a > 0.5 ? "by month, °F" : "by date, °F");
  },
}, {
  name: "Sunspots wound on a spiral", group: G1, note: "Yearly sunspot numbers, 1700-1988: when one turn is close to 11 years the peaks line up.",
  draw(g, t, s) {
    const T0 = 11.05 + 2.4 * cos((t * TAU) / 16) * (abs(cos((t * TAU) / 16)) > 0.12 ? 1 : 0.3), f = fs(s), cx = s.w / 2, cy = s.h / 2 + f * 0.4, Rm = min(s.w, s.h) / 2 - f * 0.9, w = Rm * 0.86 / (289 / 8.6);
    for (let i = 0; i < 289; i++) { const a = (i / T0) * TAU - PI / 2, b = ((i + 1) / T0) * TAU - PI / 2, r = Rm * 0.14 + (i / T0) * w * (T0 / 8.6) * 0.98; g.strokeStyle = s.mix(s.c.raised, s.p[1], (SUN[i] / 160) ** 0.8); g.lineWidth = max(1.5, w * T0 / 8.6 * 0.86); g.beginPath(); g.arc(cx, cy, r, a, b + 0.02); g.stroke(); }
    cap(g, s, "one turn"); T(g, s, T0.toFixed(1) + " years", f * 1.1, f * 2.5, { al: "left", col: s.c.accent });
  },
}, {
  name: "Temperature line turns into stripes", group: G1, note: "Global yearly temperature, 1880-2018 (NASA GISTEMP v3), as a line of dots that stretches into Ed Hawkins style stripes.",
  src: "https://showyourstripes.info/",
  draw(g, t, s) {
    const u = t % 10, p = mk(s, 0, GIS.length, -55, 105, { l: 0, r: 0, t: 1, b: 1 }), w = p.w / GIS.length;
    const K = (i) => sg(u, 2 + i * 0.012, 3.4 + i * 0.012) - sg(u, 8.2, 9.8);
    GIS.forEach((v, i) => { const k = K(i), y = p.Y(v), h = lp(w * 1.2, s.h, k), c = v > 0 ? s.mix(s.c.raised, s.p[1], v / 70) : s.mix(s.c.raised, s.p[3], -v / 45); R(g, i * w, lp(y - h / 2, 0, k), w + 0.6, h, lp(0, 1, k) > 0.02 || abs(v) > 8 ? c : s.mix(c, s.c.faint, 0.4)); });
    const a = 1 - K(0) * 1.5; if (a > 0) { g.globalAlpha = a; L(g, 0, p.Y(0), s.w, p.Y(0), s.c.faint, 1, [2, 4]); g.globalAlpha = 1; cap(g, s, "difference from 1951-1980", a); T(g, s, "1880", 6, s.h - fs(s), { al: "left", a }); T(g, s, "2018", s.w - 6, s.h - fs(s), { al: "right", a }); }
  },
}, {
  name: "Years laid over each other", group: G1, note: "Monthly airline passengers, 1949-1960: one long line is cut into years that share a January.",
  draw(g, t, s) {
    const u = t % 11, p = mk(s, 0, 143, 80, 640, { r: 3.4 }), a = sg(u, 2, 4.6) - sg(u, 8.6, 10.6);
    ax(g, s, p, null, [200, 400, 600]);
    for (let y = 0; y < 12; y++) { const col = s.mix(s.p[2], s.p[0], y / 11), ps = rng(12, (m) => [lp(p.X(y * 12 + m), p.X(m * 13), a), p.Y(AIR[y * 12 + m])]); S(g, ps, col, 1.6); if (y < 11) { g.globalAlpha = 1 - a; S(g, [ps[11], [lp(p.X(y * 12 + 12), p.X(0), a), p.Y(AIR[y * 12 + 12])]], col, 1.6); g.globalAlpha = 1; } if (y % 4 === 3 || y === 0) T(g, s, 1949 + y, ps[11][0] + 4, ps[11][1], { al: "left", col, a, k: 0.92 }); }
    MON.forEach((m, i) => T(g, s, m, p.X(i * 13), p.b + p.f, { a, col: s.c.faint, k: 0.92 }));
    cap(g, s, a > 0.5 ? "by month of the year" : "thousands of passengers");
  },
});
const G2 = "Bars and counts";
const HAIR = ["black", "brown", "red", "blond"], EYE = ["brown", "blue", "hazel", "green"], HE = [[68, 20, 15, 5], [119, 84, 54, 29], [26, 17, 14, 14], [7, 94, 10, 16]];
const TIT = [["1st", 203, 122], ["2nd", 118, 167], ["3rd", 178, 528], ["crew", 212, 673]]; // class, survived, died
const LET = [["A", 8.2], ["C", 2.8], ["D", 4.3], ["E", 12.7], ["H", 6.1], ["I", 7], ["L", 4], ["N", 6.7], ["O", 7.5], ["R", 6], ["S", 6.3], ["T", 9.1], ["U", 2.8]];
const VAD = [["50-54", 11.7, 15.4], ["55-59", 18.1, 24.3], ["60-64", 26.9, 37], ["65-69", 41, 54.6], ["70-74", 66, 71.1]];

items.push({
  name: "Bars grow one after another", group: G2, note: "Hair color of 592 statistics students (Snee, 1974); each bar rises with its number.",
  draw(g, t, s) {
    const u = t % 7, p = mk(s, 0, 4, 0, 300, { l: 1.4 }), v = [108, 286, 71, 127], c = ["#2b2622", "#7a4a2a", "#b4532a", "#d1a545"], w = p.w / 4;
    L(g, p.l, p.b, p.r, p.b, s.c.faint);
    v.forEach((q, i) => { const k = 0.03 + 0.97 * sg(u, i * 0.3, 1.5 + i * 0.3), o = 1 - lin(u, 6.4, 6.95), h = (p.b - p.Y(q)) * k * lp(0.03, 1, o); R(g, p.l + w * (i + 0.18), p.b - h, w * 0.64, h, i === 0 ? s.c.ink : c[i]); T(g, s, round(q * k * lp(0.03, 1, o)), p.l + w * (i + 0.5), p.b - h - p.f * 0.8, { col: s.c.ink }); T(g, s, HAIR[i], p.l + w * (i + 0.5), p.b + p.f, {}); });
  },
}, {
  name: "Bars sort themselves", group: G2, note: "Letter frequency in English, percent: from alphabet order to size order and back, with staggered moves.",
  draw(g, t, s) {
    const u = t % 9, n = LET.length, o = rng(n).sort((a, b) => LET[b][1] - LET[a][1]), p = mk(s, 0, n, 0, 13.5, { l: 1.4, t: 2.8 }), w = p.w / n;
    L(g, p.l, p.b, p.r, p.b, s.c.faint);
    LET.forEach(([c, v], i) => { const r = o.indexOf(i), k = sg(u, 1.2 + r * 0.08, 2.5 + r * 0.08) - sg(u, 5.6 + i * 0.08, 6.9 + i * 0.08), x = p.l + lp(i, r, k) * w, y = p.Y(v); R(g, x + w * 0.12, y, w * 0.76, p.b - y, s.mix(s.c.raised, s.c.accent, 0.35 + v / 20)); T(g, s, c, x + w / 2, p.b + p.f, { col: s.c.ink }); });
    cap(g, s, u > 1.8 && u < 6.2 ? "by frequency" : "by alphabet");
  },
}, {
  name: "Grouped bars become stacked", group: G2, note: "Eye color within hair color: side by side to compare parts, then stacked to compare totals (Snee, 1974).",
  draw(g, t, s) {
    const u = t % 9, p = mk(s, 0, 4, 0, 300, { l: 2.6 }), W = p.w / 4, w = W * 0.8, col = ["#7a4a2a", s.p[3], s.p[2], s.p[5]];
    const k1 = sg(u, 1.5, 2.7) - sg(u, 7.4, 8.6), k2 = sg(u, 2.7, 3.9) - sg(u, 6.2, 7.4);
    ax(g, s, p, null, [0, 100, 200, 300]);
    HE.forEach((r, i) => { let a = 0; r.forEach((v, j) => { const x = p.l + W * i + W * 0.1; R(g, lp(x + (w / 4) * j, x, k2), p.Y(v + a * k1), lp(w / 4 - 1, w, k2), p.b - p.Y(v), col[j]); a += v; }); T(g, s, HAIR[i], p.l + W * (i + 0.5), p.b + p.f, {}); });
    let x = p.r; [...EYE].reverse().forEach((e, i) => { T(g, s, e, x, p.f * 1.2, { al: "right", col: s.mix(col[3 - i], s.c.ink, 0.15) }); x -= (e.length + 1) * p.f * 0.62; });
    cap(g, s, "eyes");
  },
}, {
  name: "Stacked counts become percent", group: G2, note: "People on the Titanic by class: counts first, then every bar is stretched to 100 percent to compare the rates.",
  draw(g, t, s) {
    const u = t % 9, k = sg(u, 1.6, 3.4) - sg(u, 6.8, 8.6), p = mk(s, 0, 4, 0, 900, { l: 3 }), W = p.w / 4;
    TIT.forEach(([n, a, b], i) => { const x = p.l + W * i + W * 0.14, w = W * 0.72, z = lp(1, 885 / (a + b), k), y1 = p.Y(a * z), y2 = p.Y((a + b) * z); R(g, x, y1, w, p.b - y1, s.c.accent); R(g, x, y2, w, y1 - y2 - 1, s.a(s.p[1], 0.45)); T(g, s, k > 0.5 ? round((100 * a) / (a + b)) + "%" : a, x + w / 2, y1 + p.f, { col: s.c.panel, b: 1, a: abs(k - 0.5) * 4 }); T(g, s, n, x + w / 2, p.b + p.f); });
    L(g, p.l, p.b, p.r, p.b, s.c.faint); cap(g, s, k > 0.5 ? "share who survived" : "number who survived");
  },
}, {
  name: "Likert bars diverge from the middle", group: G2, note: "Five-point answers slide so that the neutral middle is aligned, which makes agreement easy to compare. Made-up answers.",
  draw(g, t, s) {
    const u = t % 9, k = sg(u, 1.5, 3.2) - sg(u, 7, 8.6), f = fs(s), V = [[5, 10, 20, 40, 25], [10, 25, 30, 25, 10], [30, 30, 15, 15, 10], [4, 8, 10, 33, 45], [20, 15, 30, 20, 15]], n = 5, l = f * 2.6, r = s.w - f * 1.2, t0 = f * 3, h = (s.h - t0 - f * 1.4) / n, col = [s.p[1], s.mix(s.p[1], s.c.panel, 0.5), s.c.line, s.mix(s.p[0], s.c.panel, 0.5), s.p[0]], w = r - l;
    V.forEach((v, i) => { const sc = lp(1, 0.62, k) * w / 100; let x = lp(l, l + w * 0.45 - (v[0] + v[1] + v[2] / 2) * sc, sg(k, 0, 1)); v.forEach((q, j) => { R(g, x, t0 + h * i + h * 0.15, q * sc - 1, h * 0.7, col[j]); x += q * sc; }); T(g, s, "Q" + (i + 1), f * 0.9, t0 + h * (i + 0.5), { al: "left" }); });
    g.globalAlpha = k; L(g, l + w * 0.45, t0, l + w * 0.45, s.h - f * 1.2, s.c.ink, 1); g.globalAlpha = 1;
    T(g, s, "disagree", l, f * 1.6, { al: "left", col: s.p[1] }); T(g, s, "agree", r, f * 1.6, { al: "right", col: s.p[0] });
  },
}, {
  name: "Population pyramid grows old", group: G2, note: "A cohort model where births fall: every five years each bar moves up one step and loses some people.",
  init(s) { const n = 18, sv = rng(n, (i) => (i < 11 ? 0.99 : cl(0.99 - (i - 10) ** 2 * 0.0125))); let a = [100]; for (let i = 1; i < n; i++) a.push(a[i - 1] * sv[i - 1] * 0.9); const o = [a]; for (let q = 0; q < 24; q++) { const b = sum(a.slice(4, 8)) / 4 * lp(1.5, 0.72, cl(q / 10)); a = [b, ...a.slice(0, -1).map((v, i) => v * sv[i])]; o.push(a); } s.st.o = o; s.st.m = max(...o.flat()) * 1.04; },
  draw(g, t, s) {
    const q = cl(((t % 15) - 0.6) / 13) * 23.99, i = floor(q), k = ez(q - i), o = s.st.o, n = 18, f = fs(s), t0 = f * 2.6, h = (s.h - t0 - f) / n, cx = s.w / 2, W = s.w / 2 - f * 2.4;
    g.save(); g.beginPath(); g.rect(0, t0 - 2, s.w, s.h - t0 - f + 2); g.clip();
    for (let j = -1; j < n; j++) { const a = j < 0 ? o[i + 1][0] : o[i][j], b = j + 1 < n ? o[i + 1][j + 1] : 0, v = lp(a, b, k) / s.st.m, y = s.h - f - (j + 1 + k) * h; R(g, cx - f * 1.3 - v * W, y, v * W, h - 1, s.a(s.p[0], 0.8)); R(g, cx + f * 1.3, y, min(1, v * (j > 10 ? 1.04 : 0.98)) * W, h - 1, s.a(s.p[1], 0.75)); }
    g.restore(); for (const a of [0, 20, 40, 60, 80]) T(g, s, a, cx, s.h - f - (a / 5 + 0.5) * h, { col: s.c.faint }); cap(g, s, "year " + round(q * 5)); T(g, s, "men", cx - f * 2, f * 1.3, { al: "right", col: s.p[0] }); T(g, s, "women", cx + f * 2, f * 1.3, { al: "left", col: s.p[1] });
  },
}, {
  name: "Waterfall of gains and losses", group: G2, note: "Each step starts where the last one ended, so the path from the first to the last total is visible. Made-up budget.",
  draw(g, t, s) {
    const u = t % 9, V = [["start", 60], ["sales", 45], ["rent", -22], ["pay", -38], ["grant", 30], ["tax", -14]], n = 7, p = mk(s, 0, n, 0, 118, { l: 1.2 }), w = p.w / n; let c = 0; L(g, p.l, p.b, p.r, p.b, s.c.faint);
    V.forEach(([a, v], i) => { const k = sg(u, 0.1 + i * 0.7, 1 + i * 0.7), y0 = p.Y(c), y1 = p.Y(c + v * k); if (i && k > 0) L(g, p.l + w * (i - 0.2), y0, p.l + w * (i + 0.2), y0, s.c.faint); R(g, p.l + w * i + w * 0.12, min(y0, y1), w * 0.76, max(1, abs(y1 - y0)), i ? (v > 0 ? s.p[0] : s.p[1]) : s.c.muted); if (k > 0) T(g, s, (i && v > 0 ? "+" : "") + v, p.l + w * (i + 0.5), min(y0, y1) - p.f * 0.75, { a: k, col: s.c.ink }); T(g, s, a, p.l + w * (i + 0.5), p.b + p.f, { k: 0.9 }); c += v; });
    const k = sg(u, 5, 6.2); R(g, p.l + w * 6.12, p.Y(c * k), w * 0.76, p.b - p.Y(c * k), s.c.muted); T(g, s, c, p.l + w * 6.5, p.Y(c * k) - p.f * 0.75, { a: k, col: s.c.ink, b: 1 }); T(g, s, "end", p.l + w * 6.5, p.b + p.f, { k: 0.9 });
  },
}, {
  name: "Bullet charts reach their targets", group: G2, note: "A bar for the value, a tick for the target and gray bands for poor, fair and good. Made-up values.",
  draw(g, t, s) {
    const u = t % 8, f = fs(s), V = [["speed", 0.72, 0.8, [0.45, 0.7]], ["quality", 0.88, 0.75, [0.5, 0.8]], ["cost", 0.55, 0.6, [0.35, 0.65]], ["reach", 0.66, 0.9, [0.4, 0.75]]], l = f * 6, w = s.w - l - f * 1.4, h = (s.h - f * 2) / 4;
    V.forEach(([n, v, z, b], i) => { const y = f + h * i + h * 0.22, H = h * 0.5, k = 0.02 + 0.98 * sg(u, i * 0.3, 1.8 + i * 0.3) * (1 - lin(u, 7.5, 7.98)); [1, b[1], b[0]].forEach((q, j) => R(g, l, y, w * q, H, s.mix(s.c.raised, s.c.faint, j * 0.22))); R(g, l, y + H * 0.33, w * v * k, H * 0.34, v >= z ? s.p[0] : s.p[1]); R(g, l + w * z - 1.5, y + H * 0.12, 3, H * 0.76, s.c.ink); T(g, s, n, l - f * 0.7, y + H / 2, { al: "right", serif: 1, k: 1.15, col: s.c.ink }); });
  },
}, {
  name: "Bars thin into lollipops", group: G2, note: "Same values with less ink: the bar shrinks to a stem and its end becomes a dot. Virginia death rates, 1940.",
  draw(g, t, s) {
    const u = t % 8, p = mk(s, 0, 80, 0, 5, { l: 5, t: 1.6 }), h = p.h / 5; ax(g, s, p, [0, 25, 50, 75]);
    VAD.forEach(([n, v], i) => { const k = sg(u, 1.2 + i * 0.12, 2.6 + i * 0.12) - sg(u, 5.8 + i * 0.12, 7.2 + i * 0.12), y = p.t + h * (i + 0.5), H = lp(h * 0.66, 1.6, k); R(g, p.l, y - H / 2, p.X(v) - p.l, H, s.mix(s.c.accent, s.c.muted, k * 0.5)); D(g, p.X(v), y, h * 0.2 * k, s.c.accent); T(g, s, n, p.l - p.f * 0.6, y, { al: "right" }); });
  },
}, {
  name: "Dumbbell gaps open", group: G2, note: "Rural and urban death rates of men by age, Virginia 1940: two dots part, and the bar between them is the gap.",
  draw(g, t, s) {
    const u = t % 8, p = mk(s, 5, 86, 0, 5, { l: 5, t: 2.6 }), h = p.h / 5; ax(g, s, p, [10, 30, 50, 70]);
    VAD.forEach(([n, a, b], i) => { const k = sg(u, 0.7 + i * 0.25, 2 + i * 0.25) * (1 - sg(u, 7, 7.9)), y = p.t + h * (i + 0.5), m = (a + b) / 2, x0 = p.X(lp(m, a, k)), x1 = p.X(lp(m, b, k)); L(g, p.l, y, p.r, y, s.c.line); L(g, x0, y, x1, y, s.c.faint, 3); D(g, x0, y, h * 0.17, s.p[0]); D(g, x1, y, h * 0.17, s.p[1]); T(g, s, n, p.l - p.f * 0.6, y, { al: "right" }); T(g, s, "+" + (b - a).toFixed(1), p.r, y - h * 0.26, { al: "right", a: k * 2 - 1, k: 0.92 }); });
    T(g, s, "rural", p.l, p.f * 1.3, { al: "left", col: s.p[0] }); T(g, s, "urban", p.l + p.f * 4.4, p.f * 1.3, { al: "left", col: s.p[1] });
  },
}, {
  name: "Bar race of compound growth", group: G2, note: "Five starts and five growth rates: small but fast overtakes large but slow. Computed, not real companies.",
  draw(g, t, s) {
    const y = min(30, (t % 16) * 2.2), A = [[50, 1.02], [32, 1.05], [20, 1.08], [11, 1.12], [6, 1.16]], n = 5, f = fs(s), l = f * 3.8, r = s.w - f * 4, t0 = f * 2.6, h = (s.h - t0 - f * 0.8) / n, val = (i, q) => A[i][0] * A[i][1] ** q;
    const R0 = (i, q) => { let c = 0; for (let j = 0; j < n; j++) if (j !== i) c += cl(0.5 + (log(val(j, q)) - log(val(i, q))) * 9); return c; }, M = max(...A.map((_, i) => val(i, y)));
    A.forEach((a, i) => { const Y = t0 + h * R0(i, y), v = val(i, y), w = ((r - l) * v) / M; R(g, l, Y + h * 0.14, w, h * 0.72, s.a(s.p[i], 0.85)); T(g, s, "+" + round((a[1] - 1) * 100) + "%", l - f * 0.5, Y + h / 2, { al: "right", col: s.p[i] }); T(g, s, v.toFixed(0), l + w + f * 0.5, Y + h / 2, { al: "left", col: s.c.ink }); });
    cap(g, s, "growth per year"); capR(g, s, "year " + floor(y));
  },
}, {
  name: "Marimekko of Berkeley admissions", group: G2, note: "Column width is the number of applicants, column height the share admitted; six departments, 1973.",
  src: "https://doi.org/10.1126/science.187.4175.398",
  draw(g, t, s) {
    const u = t % 8, V = [["A", 933, 601], ["B", 585, 370], ["C", 918, 322], ["D", 792, 269], ["E", 584, 147], ["F", 714, 46]], tot = 4526, p = mk(s, 0, tot, 0, 1, { l: 3.4 }), k1 = sg(u, 0.6, 2.2) - sg(u, 6.8, 7.9); let c = 0, e = 0; ax(g, s, p, null, [0, 0.5, 1], { fy: (v) => v * 100 + "%", nogrid: 1 });
    V.forEach(([n, a, b], i) => { const w = lp(p.w / 6, (p.w * a) / tot, k1), x = p.l + c, k = 0.05 + 0.95 * sg(u, 2 + i * 0.12, 3.2 + i * 0.12) * (1 - sg(u, 6, 6.8)), h = (p.h * b) / a * k; R(g, x + 1, p.t, w - 2, p.h, s.a(s.p[1], 0.22)); R(g, x + 1, p.b - h, w - 2, h, s.a(s.p[0], 0.85)); T(g, s, n, x + w / 2, p.b + p.f, { col: s.c.ink }); c += w; e += b; }); cap(g, s, "admitted, by department");
  },
}, {
  name: "Nightingale rose opens month by month", group: G2, note: "Deaths in the British army in the East, April 1854 to March 1855; the area of each wedge is the yearly rate per 1000.",
  src: "https://en.wikipedia.org/wiki/Florence_Nightingale",
  draw(g, t, s) {
    const u = t % 12, f = fs(s), m = min(s.w, s.h), R1 = m * 0.53 / sqrt(1023), cx = s.w * 0.54, cy = s.h * 0.375;
    for (let i = 0; i < 12; i++) { const k = sg(u, i * 0.45, 1.2 + i * 0.45), a = PI + (i / 12) * TAU, b = a + TAU / 12, d = NIG[i]; const w = (v, col) => { const r = sqrt(v) * R1 * k; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, a, b); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = s.c.panel; g.lineWidth = 0.8; g.stroke(); };
      w(d[1], s.a(s.p[3], 0.6)); [[2, s.p[1]], [3, s.c.muted]].sort((x, y) => d[y[0]] - d[x[0]]).forEach(([j, c]) => w(d[j], c)); const q = max(sqrt(max(d[1], d[3])) * R1, m * 0.17) + f, r = (a + b) / 2; T(g, s, d[0], cx + cos(r) * q, cy + sin(r) * q, { a: k, k: 0.92 }); }
    [["disease", s.p[3]], ["wounds", s.p[1]], ["other", s.c.muted]].forEach(([n, c], i) => T(g, s, n, f, s.h - f * (3.6 - i * 1.25), { al: "left", col: c }));
  },
}, {
  name: "Pareto bars with a running share", group: G2, note: "Sorted bars and a cumulative line: the marker shows how many letters cover 80 percent of these 13 letters.",
  draw(g, t, s) {
    const u = t % 8, o = [...LET].sort((a, b) => b[1] - a[1]), n = o.length, T0 = sum(o.map((x) => x[1])), p = mk(s, 0, n, 0, 1, { l: 1.4, r: 3.4 }), w = p.w / n; let c = 0; const ps = [[p.l, p.b]]; let hit = 0;
    o.forEach(([ch, v], i) => { const h = p.h * (v / T0) * 2 * (0.1 + 0.9 * sg(u, i * 0.06, 1 + i * 0.06)); c += v / T0; ps.push([p.l + w * (i + 1), p.Y(c)]); if (!hit && c >= 0.8) hit = i + 1; R(g, p.l + w * i + 1, p.b - h, w - 2, h, i < (hit || n) ? s.c.accent : s.a(s.c.accent, 0.35)); T(g, s, ch, p.l + w * (i + 0.5), p.b + p.f); });
    S(g, cut(ps, sg(u, 1.4, 4.4)), s.p[1], 2); const k = sg(u, 4.6, 5.6), y = p.Y(0.8); L(g, p.r, y, lp(p.r, p.l + w * hit, k), y, s.c.ink, 1, [3, 3]); L(g, p.l + w * hit, y, p.l + w * hit, lp(y, p.b, sg(u, 5.2, 6)) , s.a(s.c.ink, k), 1, [3, 3]); T(g, s, "80%", p.r + 4, y, { al: "left" }); T(g, s, "100%", p.r + 4, p.Y(1), { al: "left", col: s.c.faint }); L(g, p.l, p.b, p.r, p.b, s.c.faint);
  },
}, {
  name: "Points fall into a histogram", group: G2, note: "272 waiting times at the Old Faithful geyser drop into bins and pile up in two hills.",
  init(s) { const c = {}, B = 5; s.st.q = GEY.map(([, w], i) => { const b = floor((w - 40) / B); c[b] = (c[b] || 0) + 1; return [w, b, c[b], i]; }); s.st.m = max(...Object.values(c)); },
  draw(g, t, s) {
    const u = t % 11, p = mk(s, 40, 100, 0, s.st.m * 1.25, { l: 1.4 }), w = p.w / 12, bh = p.h / (s.st.m * 1.25); ax(g, s, p, [40, 60, 80, 100]);
    for (const [v, b, n, i] of s.st.q) { const t0 = i * 0.025, k = lin(u, t0, t0 + 0.8), y = lp(p.t, p.b - n * bh, k * k), q = sg(u, t0 + 0.4, t0 + 0.8), x = lp(p.X(v) - 1.5, p.l + b * w + 1, q); if (u < t0) continue; R(g, x, y, lp(3, w - 2, q), max(1, lp(3, bh - 0.5, q)), s.a(s.c.accent, 0.85)); }
    const m = min(272, floor(u / 0.025)); cap(g, s, "minutes until the next eruption"); T(g, s, m, p.r, p.t + p.f * 0.4, { al: "right" });
  },
}, {
  name: "Histogram with changing bin width", group: G2, note: "The same 272 eruption times with bins from coarse to fine: too wide hides the two groups, too narrow shows noise.",
  draw(g, t, s) {
    const u = t % 12, W = [2, 0.8, 0.4, 0.2, 0.1, 0.4], i = min(5, floor(u / 2)), k = sg(u - i * 2, 0, 0.7), h = W[i], p = mk(s, 1.4, 5.4, 0, 0.92, { l: 1.4 }); ax(g, s, p, [2, 3, 4, 5]);
    const d = (w) => { const o = Array(round(4 / w)).fill(0); GEY.forEach(([e]) => o[min(o.length - 1, floor((e - 1.4) / w))]++); return o.map((c) => c / 272 / w); };
    const a = d(W[(i + 5) % 6]), b = d(h); for (let j = 0; j < b.length; j++) { const x = p.X(1.4 + j * h), wd = p.w * h / 4, c = floor((j + 0.5) / b.length * a.length), y = p.Y(lp(a[c], b[j], k)); R(g, x + 0.5, y, wd - 1, p.b - y, s.a(s.c.accent, 0.75)); }
    GEY.forEach(([e], j) => { if (j % 2 === 0) L(g, p.X(e), p.b - 4, p.X(e), p.b, s.a(s.c.ink, 0.35)); }); cap(g, s, "bins of " + h + " minutes");
  },
}, {
  name: "Isotype rows of people", group: G2, note: "One figure stands for 50 people on the Titanic; survivors are dark. Repeat the sign, do not make it bigger.",
  draw(g, t, s) {
    const u = t % 9, f = fs(s), l = f * 4, h = (s.h - f * 3) / 4, w = (s.w - l - f) / 18.5; let q = 0;
    TIT.forEach(([n, a, b], i) => { const A = round(a / 50), N = round((a + b) / 50); T(g, s, n, f * 0.9, f * 2.4 + h * (i + 0.5), { al: "left", serif: 1, k: 1.15, col: s.c.ink });
      for (let j = 0; j < N; j++) { const k = sg(u, q * 0.06, 0.4 + q * 0.06), x = l + w * (j + 0.5), y = f * 2.4 + h * (i + 0.5), z = min(h * 0.62, w * 2.6); g.globalAlpha = k; const c = s.mix(s.c.faint, j < A ? s.c.accent : s.c.line, sg(u, 4 + j * 0.02, 4.8 + j * 0.02)); D(g, x, y - z * 0.36, z * 0.12, c); g.fillStyle = c; g.beginPath(); g.moveTo(x - w * 0.36, y - z * 0.18); g.lineTo(x + w * 0.36, y - z * 0.18); g.lineTo(x + w * 0.22, y + z * 0.5); g.lineTo(x - w * 0.22, y + z * 0.5); g.fill(); q++; } }); g.globalAlpha = 1; cap(g, s, "one figure = 50 people");
  },
}, {
  name: "Waffle of one hundred squares", group: G2, note: "One square is one percent of the 2201 people on the Titanic, filled class by class.",
  draw(g, t, s) {
    const u = t % 9, f = fs(s), z = min(s.h - f * 2, s.w * 0.62), c = z / 10, x0 = f, y0 = (s.h - z) / 2, P = [["1st", 15], ["2nd", 13], ["3rd", 32], ["crew", 40]]; let q = 0; // 325, 285, 706, 885 of 2201 by largest remainder
    P.forEach(([n, v], i) => { const s0 = q; for (let j = 0; j < v; j++, q++) { const k = sg(u, q * 0.04, 0.4 + q * 0.04), x = x0 + floor(q / 10) * c, y = y0 + (9 - (q % 10)) * c; R(g, x + 1, y + 1, c - 2, c - 2, s.c.raised); const m = (c - 2) * k; R(g, x + c / 2 - m / 2, y + c / 2 - m / 2, m, m, s.p[i]); } const k = lin(u, s0 * 0.04, s0 * 0.04 + 0.5); T(g, s, n, x0 + z + f, y0 + z * (0.2 + i * 0.2), { al: "left", col: s.p[i], a: k, serif: 1, k: 1.2 }); T(g, s, v + "%", s.w - f, y0 + z * (0.2 + i * 0.2), { al: "right", a: k }); });
  },
}, {
  name: "Gantt plan with dependencies", group: G2, note: "Tasks wait for the ones they depend on; the darker chain is the critical path. Made-up plan, dates computed.",
  init(s) { const Q = [["read", 3, []], ["design", 4, [0]], ["data", 6, [0]], ["build", 5, [1]], ["test", 4, [2, 3]], ["write", 3, [3]], ["ship", 1, [4, 5]]], st = [], en = []; Q.forEach(([, d, w], i) => { st[i] = max(0, ...w.map((j) => en[j])); en[i] = st[i] + d; }); const T0 = max(...en), cr = Array(7).fill(false); const go = (i) => { cr[i] = true; Q[i][2].forEach((j) => en[j] === st[i] && go(j)); }; go(6); s.st = { Q, st, en, T0, cr }; },
  draw(g, t, s) {
    const { Q, st, en, T0, cr } = s.st, now = ((t % 10) / 8) * T0, p = mk(s, 0, T0, 0, 7, { l: 5, t: 1.2 }), h = p.h / 7; ax(g, s, p, [0, 5, 10, 15]);
    Q.forEach(([n, , w], i) => { const y = p.t + h * (i + 0.5), a = p.X(st[i]), b = p.X(en[i]); R(g, a, y - h * 0.3, b - a, h * 0.6, s.a(cr[i] ? s.p[1] : s.p[0], 0.22)); const e = p.X(cl(now, st[i], en[i])); R(g, a, y - h * 0.3, e - a, h * 0.6, cr[i] ? s.p[1] : s.p[0]); T(g, s, n, p.l - p.f * 0.6, y, { al: "right", serif: 1, k: 1.1, col: s.c.ink }); w.forEach((j) => { const x = p.X(en[j]), y0 = p.t + h * (j + 0.8); S(g, [[x - 3, y0], [x - 3, y - h * 0.12], [a, y - h * 0.12]], s.c.faint, 1); }); });
    if (now < T0) L(g, p.X(now), p.t, p.X(now), p.b, s.c.ink, 1);
  },
}, {
  name: "Stem and leaf plot writes itself", group: G2, note: "Mean temperature in New Haven, 1912-1971, °F: the digits themselves form the histogram.",
  draw(g, t, s) {
    const u = t % 11, f = fs(s), r = {}; NH.forEach((v, i) => { const a = floor(v); (r[a] ??= []).push([round((v - a) * 10), i]); }); const n = 8, h = (s.h - f * 1.6) / n, x0 = f * 4.4, w = min(f * 1, (s.w - x0 - f) / 18), so = ez((u - 5.4) / 1.6);
    L(g, x0 - f * 0.6, f * 0.8, x0 - f * 0.6, s.h - f * 0.8, s.c.faint);
    for (let a = 47; a < 55; a++) { const y = f * 0.8 + h * (a - 46.5); T(g, s, a, x0 - f * 1.2, y, { al: "right", col: s.c.ink, k: 1.15 }); const q = r[a] || [], o = [...q].sort((m, k) => m[0] - k[0] || m[1] - k[1]); q.forEach((d, j) => T(g, s, d[0], x0 + w * (lp(j, o.indexOf(d), so) + 0.3), y, { a: lin(u, d[1] * 0.07, d[1] * 0.07 + 0.3), col: s.c.accent, k: 1.15 })); }
  },
});

const G3 = "Distributions";
const PET = rng(3, (k) => IRIS.slice(k * 50, k * 50 + 50).map((r) => r[2] / 10)), SEP = rng(3, (k) => IRIS.slice(k * 50, k * 50 + 50).map((r) => r[0] / 10)), SPE = ["setosa", "versicolor", "virginica"];
// Closest free offset from the axis for equal circles, in the order of the values.
const swarm = (xs, r) => { const o = rng(xs.length).sort((a, b) => xs[a] - xs[b]), pl = [], out = []; for (const i of o) { let y = 0; const near = pl.filter((q) => abs(q[0] - xs[i]) < 2 * r), c = [0]; for (const q of near) { const d = sqrt(4 * r * r - (q[0] - xs[i]) ** 2) + 1e-6; c.push(q[1] + d, q[1] - d); } c.sort((a, b) => abs(a) - abs(b)); for (y of c) if (near.every((q) => (q[0] - xs[i]) ** 2 + (q[1] - y) ** 2 > 4 * r * r - 1e-4)) break; pl.push([xs[i], y]); out[i] = y; } return out; };

items.push({
  name: "Beeswarm of petal lengths", group: G3, note: "Every flower of the iris data is one dot, moved off the axis just far enough not to cover another.",
  init(s) { const p = mk(s, 0.7, 7.2, 0, 1, { l: 1.2 }), xs = IRIS.map((r) => p.X(r[2] / 10)), r = min(p.h / 34, p.w / 90); s.st = { p, xs, r, y: swarm(xs, r) }; },
  draw(g, t, s) {
    const { p, xs, r, y } = s.st, u = t % 9, cy = (p.t + p.b) / 2; ax(g, s, p, [1, 3, 5, 7]);
    xs.forEach((x, i) => { const k = sg(u, 1 + (x - p.l) / p.w, 2.4 + (x - p.l) / p.w) * (1 - sg(u, 8, 8.9)); D(g, x, cy + y[i] * k, r * 0.92, s.a(s.p[floor(i / 50)], lp(0.5, 0.9, k))); });
    cap(g, s, "petal length, cm"); SPE.forEach((n, i) => T(g, s, n, p.l + p.w * [0.13, 0.52, 0.86][i], p.b - p.f * 0.8, { col: s.p[i], k: 0.95 }));
  },
}, {
  name: "Violins from mirrored densities", group: G3, note: "A density curve grows on one side, then its mirror image closes the violin. Sepal length of three iris species.",
  draw(g, t, s) {
    const u = t % 9, p = mk(s, 0, 3, 4, 8.3, { l: 2.6 }), W = p.w / 3 * 0.42; ax(g, s, p, null, [4, 5, 6, 7, 8]);
    SEP.forEach((v, i) => { const f = kde(v, 0.18), x = p.X(i + 0.5), a = asc(v), k = 0.04 + 0.96 * sg(u, i * 0.3, 1.6 + i * 0.3), m = sg(u, 2.4 + i * 0.2, 3.6 + i * 0.2), q = rng(56, (j) => { const y = a[0] - 0.35 + ((a[49] - a[0] + 0.7) * j) / 55; return [f(y) * W * 0.9, p.Y(y)]; }); const r = q.map(([d, y]) => [x + d * k, y]), l = q.map(([d, y]) => [x - d * m, y]).reverse(); F(g, [...r, ...l], s.a(s.p[i], 0.3)); S(g, r, s.p[i], 1.5); S(g, l, s.p[i], 1.5); const e = sg(u, 4, 5); L(g, x, p.Y(qt(a, 0.25)), x, p.Y(qt(a, 0.75)), s.a(s.c.ink, e), 4); D(g, x, p.Y(qt(a, 0.5)), 3 * e, s.c.panel); T(g, s, SPE[i], x, p.b + p.f, { col: s.p[i], k: 0.95 }); });
  },
}, {
  name: "Density as a sum of bumps", group: G3, note: "Kernel density estimate: one small bell per data point, added up, with a bandwidth that breathes.",
  init(s) { s.st.v = [1.2, 1.7, 2.1, 2.3, 2.8, 4.9, 5.3, 5.6, 6.8]; },
  draw(g, t, s) {
    const h = 0.55 - 0.38 * cos((t * TAU) / 9 + 0.6), v = s.st.v, p = mk(s, 0, 8, 0, 0.42, { l: 1.2, b: 1.6 }), f = kde(v, h), n = 90, xs = rng(n, (i) => (i / (n - 1)) * 8);
    v.forEach((c) => { S(g, xs.map((x) => [p.X(x), p.Y(npdf(x, c, h) / v.length)]), s.a(s.p[2], 0.8), 1); L(g, p.X(c), p.b, p.X(c), p.b + p.f * 0.6, s.p[1], 2); });
    const d = xs.map((x) => [p.X(x), p.Y(f(x))]); F(g, [...d, [p.r, p.b], [p.l, p.b]], s.a(s.c.accent, 0.12)); S(g, d, s.c.accent, 2.2); L(g, p.l, p.b, p.r, p.b, s.c.faint); cap(g, s, "bandwidth " + h.toFixed(2));
  },
}, {
  name: "Box plot from sorted points", group: G3, note: "Points line up in order, the quarter marks are picked out, and the box, median and whiskers close around them.",
  init(s) { s.st.v = asc([...rng(26, () => 5 + gauss(s.rnd) * 1.25), 9.6]); s.st.j = rng(27, () => s.rnd()); s.st.o = rng(27, () => floor(s.rnd() * 27)); },
  draw(g, t, s) {
    const u = t % 10, v = s.st.v, p = mk(s, 1.5, 10, 0, 1, { l: 1.2 }), a = qt(v, 0.25), m = qt(v, 0.5), b = qt(v, 0.75), I = b - a, lo = v.find((x) => x >= a - 1.5 * I), hi = [...v].reverse().find((x) => x <= b + 1.5 * I), y = p.t + p.h * 0.36, h = p.h * 0.17; ax(g, s, p, [2, 4, 6, 8, 10]);
    const k = sg(u, 0.8, 2.2), e = sg(u, 3, 4.2), w = sg(u, 4.2, 5.2);
    v.forEach((x, i) => { const Q = i === 13 || i === 6 || i === 7 || i === 19 || i === 20; D(g, p.X(x), lp(p.t + p.h * (0.62 + 0.3 * s.st.j[i]), p.Y(0.04 + 0.32 * (i / 26)), k), 3, x > hi ? s.p[1] : Q && u > 2.2 ? s.p[2] : s.a(s.c.muted, 0.6)); });
    if (e > 0) { R(g, p.X(lp(m, a, e)), y - h, p.X(lp(m, b, e)) - p.X(lp(m, a, e)), 2 * h, s.a(s.c.accent, 0.16)); g.strokeStyle = s.c.accent; g.lineWidth = 1.6; g.strokeRect(p.X(lp(m, a, e)), y - h, p.X(lp(m, b, e)) - p.X(lp(m, a, e)), 2 * h); L(g, p.X(m), y - h, p.X(m), y + h, s.c.accent, 3); L(g, p.X(a), y, p.X(lp(a, lo, w)), y, s.c.accent, 1.6); L(g, p.X(b), y, p.X(lp(b, hi, w)), y, s.c.accent, 1.6); O(g, p.X(v[26]), y, 3 * w, s.p[1], 1.6); }
    cap(g, s, u < 0.8 ? "27 points" : u < 3 ? "in order, with quarter marks" : u < 4.2 ? "the middle half" : "whiskers, and one outlier");
  },
}, {
  name: "Raincloud plot falls into place", group: G3, note: "A cloud (density), a box and the rain (raw points) together, for petal length of three iris species.",
  draw(g, t, s) {
    const u = t % 9, p = mk(s, 0.7, 7.2, 0, 3, { l: 1.2, t: 1.4 }), h = p.h / 3; ax(g, s, p, [1, 3, 5, 7]);
    PET.forEach((v, i) => { const y = p.t + h * (i + 0.56), f = kde(v, i ? 0.2 : 0.08), a = asc(v), pk = max(...rng(40, (j) => f(lp(a[0], a[49], j / 39)))), k = 0.05 + 0.95 * sg(u, i * 0.3, 1.4 + i * 0.3), d = rng(50, (j) => { const x = lp(a[0] - 0.4, a[49] + 0.4, j / 49); return [p.X(x), y - (f(x) / pk) * h * 0.5 * k]; }); F(g, [...d, [d[49][0], y], [d[0][0], y]], s.a(s.p[i], 0.4)); S(g, d, s.p[i], 1.4); v.forEach((x, j) => { const q = lin(u, 1.2 + i * 0.3 + (j % 17) * 0.06, 1.8 + i * 0.3 + (j % 17) * 0.06); if (q > 0) D(g, p.X(x), lp(y, y + h * (0.24 + 0.15 * ((j * 0.618) % 1)), q * q), 1.5, s.a(s.p[i], 0.8)); }); const e = sg(u, 3, 4); L(g, p.X(lp(qt(a, 0.5), a[0], e)), y + h * 0.1, p.X(lp(qt(a, 0.5), a[49], e)), y + h * 0.1, s.a(s.c.ink, e), 1); L(g, p.X(lp(qt(a, 0.5), qt(a, 0.25), e)), y + h * 0.1, p.X(lp(qt(a, 0.5), qt(a, 0.75), e)), y + h * 0.1, s.a(s.c.ink, e), 5); });
  },
}, {
  name: "Sample steps climb to the true curve", group: G3, note: "The empirical distribution function gains a step for every new point and closes in on the normal curve; the bar is the largest gap.",
  init(s) { s.st.v = rng(400, () => gauss(s.rnd)); },
  draw(g, t, s) {
    const u = t % 12, n = max(3, floor(400 ** (0.18 + 0.82 * cl(u / 10)))), v = asc(s.st.v.slice(0, n)), p = mk(s, -3, 3, 0, 1, { l: 2.6 }); ax(g, s, p, [-2, 0, 2], [0, 0.5, 1]);
    S(g, rng(70, (i) => { const x = -3 + (6 * i) / 69; return [p.X(x), p.Y(ncdf(x))]; }), s.p[1], 1.6); const ps = [[p.l, p.b]]; let bd = 0, bx = 0, by = 0; v.forEach((x, i) => { ps.push([p.X(x), p.Y(i / n)], [p.X(x), p.Y((i + 1) / n)]); for (const q of [i, i + 1]) { const d = abs(q / n - ncdf(x)); if (d > bd) { bd = d; bx = x; by = q / n; } } }); ps.push([p.r, p.t]); S(g, ps.map((q) => [cl(q[0], p.l, p.r), q[1]]), s.c.accent, 1.8); L(g, p.X(bx), p.Y(by), p.X(bx), p.Y(ncdf(bx)), s.c.ink, 3); cap(g, s, "n = " + n); T(g, s, "gap " + bd.toFixed(3), p.r, p.b - p.f, { al: "right", col: s.c.ink });
  },
}, {
  name: "Quantile plot bends for two groups", group: G3, note: "Sorted eruption times against normal quantiles: a straight line would mean normal data, the S shape shows two groups.",
  init(s) { s.st.v = asc(GEY.map((x) => x[0])); s.st.q = rng(272, (i) => nq((i + 0.5) / 272)); },
  draw(g, t, s) {
    const u = t % 8, v = s.st.v, m = avg(v), d = sdev(v), p = mk(s, -3, 3, 0.4, 6.4, { l: 2.4 }); ax(g, s, p, [-2, 0, 2], [2, 4, 6]); L(g, p.X(-2.6), p.Y(m - 2.6 * d), p.X(2.4), p.Y(m + 2.4 * d), s.p[1], 1.4); const n = floor(272 * (0.05 + 0.95 * cl(u / 5)));
    for (let i = 0; i < n; i++) { const k = sg(u, (i / 272) * 4.6, (i / 272) * 4.6 + 0.5); D(g, lp(p.l + 4, p.X(s.st.q[i]), i < 14 ? 1 : k), p.Y(v[i]), 1.8, s.a(s.c.accent, 0.8)); } cap(g, s, "eruption, min"); T(g, s, "normal quantile", p.r, p.b - p.f * 0.7, { al: "right", col: s.c.faint });
  },
}, {
  name: "Scatter gathers into hexagons", group: G3, note: "3000 points are too many to see; each moves to the center of its hexagon and the count becomes color.",
  init(s) {
    const p = mk(s, 0, 1, 0, 1, { l: 1, r: 1, t: 1, b: 1 }), r = min(p.w, p.h) / 15, dx = r * sqrt(3), dy = r * 1.5, c = new Map(), q = [];
    for (let i = 0; i < 3000; i++) { const a = i % 3 === 0, z = gauss(s.rnd), x = p.l + p.w * (a ? 0.72 + z * 0.09 : 0.38 + z * 0.13), y = p.t + p.h * (a ? 0.32 + gauss(s.rnd) * 0.1 : 0.62 - z * 0.09 + gauss(s.rnd) * 0.1); let j = round(y / dy), k = round(x / dx - (j & 1) / 2), b = [k, j], bd = 1e9; for (let jj = j - 1; jj <= j + 1; jj++) { const kk = round(x / dx - (jj & 1) / 2), X = (kk + (jj & 1) / 2) * dx, D2 = (X - x) ** 2 + (jj * dy - y) ** 2; if (D2 < bd) { bd = D2; b = [X, jj * dy]; } } const id = b[0].toFixed(1) + "," + b[1].toFixed(1); if (!c.has(id)) c.set(id, [...b, 0]); c.get(id)[2]++; q.push([x, y, b[0], b[1]]); }
    s.st = { q, r, c: [...c.values()] }; s.st.m = max(...s.st.c.map((v) => v[2]));
  },
  draw(g, t, s) {
    const u = t % 9, k = sg(u, 1.4, 3) - sg(u, 7, 8.6), { q, r, c, m } = s.st, h = sg(k, 0.5, 1);
    if (h > 0) for (const [x, y, n] of c) { const z = r * (0.3 + 0.7 * h); g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + z * sin((i * PI) / 3), y + z * cos((i * PI) / 3)); g.fillStyle = s.a(s.c.accent, h * (0.08 + 0.92 * sqrt(n / m))); g.fill(); }
    if (h < 1) { g.fillStyle = s.a(s.c.accent, 0.4 * (1 - h)); const z = s.w > 500 ? 2.4 : 1.6; for (const v of q) g.fillRect(lp(v[0], v[2], k) - z / 2, lp(v[1], v[3], k) - z / 2, z, z); }
  },
}, {
  name: "Density contours over points", group: G3, note: "Old Faithful: a two-dimensional kernel density is sliced at rising levels and leaves two islands.",
  init(s) { const n = 36, f = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let v = 0; for (const [a, b] of GEY) v += exp(-(((i / 35) * 5 + 0.8 - a) ** 2) / 0.18 - (((j / 35) * 70 + 35 - b) ** 2) / 60); f[i + j * n] = v; } s.st.f = f; s.st.m = max(...f); s.st.l = rng(9, (i) => iso(f, n, n, s.st.m * (0.06 + i * 0.105))); },
  draw(g, t, s) {
    const u = t % 9, p = mk(s, 0.8, 5.8, 35, 105, { l: 2.8 }); ax(g, s, p, [1, 2, 3, 4, 5], [40, 60, 80, 100], { nogrid: 1 }); GEY.forEach(([a, b]) => D(g, p.X(a), p.Y(b), 1.5, s.a(s.c.muted, 0.55)));
    s.st.l.forEach((q, i) => { const k = lin(u, 0.3 + i * 0.4, 0.9 + i * 0.4) * (1 - lin(u, 8, 8.8)); if (k) segs(g, q, (x) => p.l + (x / 35) * p.w, (y) => p.b - (y / 35) * p.h, s.a(s.mix(s.p[2], s.p[1], i / 8), k), 1.4); }); cap(g, s, "wait after, by length of eruption, min");
  },
}, {
  name: "Ridgeline of monthly temperatures", group: G3, note: "Twenty years of Nottingham temperatures (1920-1939) as twelve overlapping density curves.",
  draw(g, t, s) {
    const u = t % 9, f = fs(s), p = mk(s, 28, 72, 0, 1, { l: 3.2, t: 3.2, b: 2 }), h = p.h / 12; ax(g, s, p, [30, 40, 50, 60, 70], null, { fx: (v) => v + "°" });
    for (let m = 0; m < 12; m++) { const d = kde(rng(20, (y) => NOT[y * 12 + m]), 1.2), y = p.t + h * (m + 1), k = 0.08 + 0.92 * sg(u, m * 0.15, 1.6 + m * 0.15), c = s.mix(s.p[3], s.p[1], (seasonAvg[m] - 38) / 24), q = rng(80, (i) => [p.X(28 + (44 * i) / 79), y - d(28 + (44 * i) / 79) * h * 13 * k]); F(g, [...q, [p.r, y], [p.l, y]], s.mix(s.c.panel, c, 0.55)); S(g, q, s.c.panel, 2.5); S(g, q, c, 1.2); T(g, s, ["Jan", "", "Mar", "", "May", "", "Jul", "", "Sep", "", "Nov", ""][m], p.l - f * 0.5, y - h * 0.3, { al: "right", k: 0.95 }); }
  },
}, {
  name: "Letter value boxes nest", group: G3, note: "A box plot for large samples: boxes at the quarter, eighth, sixteenth and so on show the tails too. Computed sample.",
  init(s) { s.st.v = rng(3, (k) => asc(rng(3000, () => (k === 0 ? gauss(s.rnd) : k === 1 ? -log(1 - s.rnd()) * 1.3 - 1.5 : gauss(s.rnd) / sqrt(max(0.1, (rng(4, () => gauss(s.rnd) ** 2).reduce((a, b) => a + b)) / 4)))))); },
  draw(g, t, s) {
    const u = t % 9, p = mk(s, 0, 3, -5.5, 7, { l: 1.6 }); ax(g, s, p, null, [-4, 0, 4]);
    s.st.v.forEach((v, i) => { const x = p.X(i + 0.5), W = p.w / 3 * 0.38; for (let q = 7; q >= 1; q--) { const a = 0.5 ** (q + 1), k = sg(u, 0.1 + (q - 1) * 0.5, 0.9 + (q - 1) * 0.5), hi = p.Y(lp(qt(v, 0.5), qt(v, 1 - a), k)), lo = p.Y(lp(qt(v, 0.5), qt(v, a), k)), w = W * (1 - (q - 1) * 0.125); R(g, x - w, hi, 2 * w, lo - hi, s.mix(s.p[i], s.c.panel, 0.1 + (q - 1) * 0.12)); } L(g, x - W, p.Y(qt(v, 0.5)), x + W, p.Y(qt(v, 0.5)), s.c.panel, 2); T(g, s, ["normal", "exponential", "heavy tails"][i], x, p.b + p.f, { k: 0.95 }); });
  },
}, {
  name: "Scatter with side histograms", group: G3, note: "Points send their shadow to both edges, where the counts of each variable build up. Sepal length and petal length.",
  draw(g, t, s) {
    const u = t % 10, p = mk(s, 4, 8.2, 0.5, 7.3, { l: 1, r: 6, t: 4.6, b: 1 }), a = {}, b = {}; L(g, p.l, p.b, p.r, p.b, s.c.faint); L(g, p.l, p.t, p.l, p.b, s.c.faint);
    IRIS.forEach((r, i) => { const x = p.X(r[0] / 10), y = p.Y(r[2] / 10), c = s.p[floor(i / 50)], j = floor((r[0] - 40) / 3), k = floor((r[2] - 5) / 4), na = (a[j] = (a[j] || 0) + 1), nb = (b[k] = (b[k] || 0) + 1), q = sg(u, 1 + ((i * 37) % 150) * 0.02, 2 + ((i * 37) % 150) * 0.02) * (1 - lin(u, 9.2, 9.9)), z = p.f * 3.4 / 30, w = p.w * 0.3 / 4.2, h = p.h * 0.4 / 6.8; D(g, x, y, 1.9, s.a(c, 0.75)); if (q > 0) { R(g, lp(x, p.l + j * w, q), lp(y, p.t - p.f * 0.4 - na * z, q), lp(2, w - 1, q), lp(2, z + 0.2, q), s.a(c, 0.7)); R(g, lp(x, p.r + p.f * 0.4 + (nb - 1) * z * 1.1, q), lp(y, p.b - (k + 1) * h, q), lp(2, z * 1.1 + 0.2, q), lp(2, h - 1, q), s.a(c, 0.7)); } });
  },
}, {
  name: "Dots on a balance find the mean", group: G3, note: "The mean is the point where the dots balance; one far dot moves it, while the median stays.",
  draw(g, t, s) {
    const e = 9 + 9 * (0.5 - 0.5 * cos((t * TAU) / 10)), v = [3, 4, 4, 5, 5, 5, 6, 6, 7, e], m = avg(v), p = mk(s, 0, 19, 0, 1, { l: 1.2 }), y = p.t + p.h * 0.62, r = p.w / 19 * 0.42, c = {}, tilt = 0.02 * sin(t * 2.1) * sin((t * TAU) / 10);
    g.save(); g.translate(p.X(m), y); g.rotate(tilt); g.translate(-p.X(m), -y); L(g, p.l, y, p.r, y, s.c.ink, 2); v.forEach((x, i) => { const n = (c[x] = (c[x] || 0) + 1); D(g, p.X(x), y - r * (2 * n - 1) - 1, r, i === 9 ? s.p[1] : s.a(s.c.accent, 0.8)); }); g.restore();
    F(g, [[p.X(m), y + 2], [p.X(m) - r * 1.3, y + r * 2.4], [p.X(m) + r * 1.3, y + r * 2.4]], s.c.ink); T(g, s, "mean " + m.toFixed(1), p.X(m), y + r * 2.4 + p.f, { col: s.c.ink }); L(g, p.X(5), y - r * 7.4, p.X(5), y, s.p[2], 1.4, [3, 3]); T(g, s, "median 5", p.X(5), y - r * 7.4 - p.f * 0.7, { col: s.p[2] });
  },
}, {
  name: "Histogram smooths as the sample grows", group: G3, note: "More draws allow thinner bars, and the staircase approaches the bell curve.",
  init(s) { s.st.v = rng(20000, () => gauss(s.rnd)); s.st.c = {}; for (const [n, b] of [[30, 8], [200, 14], [1500, 28], [20000, 60]]) { const h = Array(b).fill(0); for (let i = 0; i < n; i++) { const j = floor(((s.st.v[i] + 3.5) / 7) * b); if (j >= 0 && j < b) h[j]++; } s.st.c[n] = h.map((x) => (x / n / 7) * b); } },
  draw(g, t, s) {
    const u = t % 10, N = [30, 200, 1500, 20000], i = min(3, floor(u / 2.2)), k = sg(u - i * 2.2, 0, 0.8), b = s.st.c[N[i]], a = i ? s.st.c[N[i - 1]] : b, p = mk(s, -3.5, 3.5, 0, 0.52, { l: 1.2 }); ax(g, s, p, [-2, 0, 2]);
    b.forEach((v, j) => { const y = p.Y(lp(a[floor(((j + 0.5) / b.length) * a.length)], v, k)); R(g, p.l + (j * p.w) / b.length, y, p.w / b.length - (b.length > 30 ? 0.5 : 1), p.b - y, s.a(s.c.accent, 0.55)); }); S(g, rng(80, (j) => { const x = -3.5 + (7 * j) / 79; return [p.X(x), p.Y(npdf(x))]; }), s.p[1], 1.6); cap(g, s, "n = " + N[i].toLocaleString("en-US"));
  },
});
const G4 = "Shares and hierarchies";
const TSURV = [[["men", 62, 118], ["women", 141, 4]], [["men", 25, 154], ["women", 93, 13]], [["men", 88, 422], ["women", 90, 106]], [["men", 192, 670], ["women", 20, 3]]];
// Squarified treemap (Bruls, Huizing and van Wijk); v sorted from large to small.
const squarify = (v, x, y, w, h) => {
  const out = [], k = (w * h) / sum(v); let i = 0;
  while (i < v.length) {
    const side = min(w, h), worst = (r) => { const a = sum(r) * k; return max((side * side * r[0] * k) / (a * a), (a * a) / (side * side * r[r.length - 1] * k)); };
    let r = [v[i]], j = i + 1; while (j < v.length && worst([...r, v[j]]) <= worst(r)) r.push(v[j++]);
    const th = (sum(r) * k) / side; let c = 0;
    for (const q of r) { const l = (q * k) / th; out.push(w <= h ? [x + c, y, l, th] : [x, y + c, th, l]); c += l; }
    if (w <= h) { y += th; h -= th; } else { x += th; w -= th; } i = j;
  }
  return out;
};
const arcBand = (cx, cy, r0, r1, a, b) => { const n = 28, o = []; for (let i = 0; i <= n; i++) { const q = lp(a, b, i / n); o.push([cx + r1 * cos(q), cy + r1 * sin(q)]); } for (let i = n; i >= 0; i--) { const q = lp(a, b, i / n); o.push([cx + r0 * cos(q), cy + r0 * sin(q)]); } return o; };
const TREE = [["A", [6, 4, 3, 2]], ["B", [5, 5, 2]], ["C", [4, 3, 1, 1]], ["D", [3, 2]]];

items.push({
  name: "Pie opens into a donut and unrolls", group: G4, note: "The ring is cut at the top and straightened into one stacked bar; angles become lengths. Hair colors again.",
  draw(g, t, s) {
    const u = t % 9, v = [286, 127, 108, 71], tot = 592, k1 = sg(u, 1.2, 2.2) - sg(u, 8, 8.8), k = sg(u, 2.8, 4.6) - sg(u, 6.6, 8), f = fs(s), R1 = min(s.w, s.h) * 0.38, r0 = lp(0, R1 * 0.62, k1), rm = (r0 + R1) / 2, th = R1 - r0; let c = 0;
    const pt = (q, d) => { const Lh = lp(TAU * rm, s.w - 3 * f, k), sp = max(1e-3, TAU * (1 - k)), rad = Lh / sp, a = -PI / 2 + (q - 0.5) * sp; const cy = s.h / 2 + f * 0.4 + rad - (1 - k) * rm; return [s.w / 2 + (rad + d) * cos(a), cy + (rad + d) * sin(a)]; };
    v.forEach((n, i) => { const a = c / tot, b = (c + n) / tot, o = []; for (let j = 0; j <= 40; j++) o.push(pt(lp(a, b, j / 40), th / 2)); for (let j = 40; j >= 0; j--) o.push(pt(lp(a, b, j / 40), -th / 2)); F(g, o, s.p[i]); S(g, o, s.c.panel, 1.5, true); const m = pt((a + b) / 2, k1 < 0.5 ? th * 0.12 : 0); T(g, s, round((100 * n) / tot) + "%", m[0], m[1], { col: s.c.panel, b: 1 }); const l = pt((a + b) / 2, th / 2 + f); T(g, s, ["brown", "blond", "black", "red"][i], l[0], l[1], { a: lin(k, 0.7, 1), k: 0.95 }); c += n; });
  },
}, {
  name: "Squarified treemap fills tile by tile", group: G4, note: "Land area of the continents, million square kilometers: each row is closed when the tiles would get thinner.",
  src: "https://vanwijk.win.tue.nl/stm.pdf",
  draw(g, t, s) {
    const u = t % 9, V = [["Asia", 44.6], ["Africa", 30.4], ["North America", 24.7], ["South America", 17.8], ["Antarctica", 14.2], ["Europe", 10.2], ["Oceania", 8.5]], f = fs(s), o = squarify(V.map((v) => v[1]), f, f, s.w - 2 * f, s.h - 2 * f);
    o.forEach(([x, y, w, h], i) => { const k = sg(u, i * 0.6, i * 0.6 + 0.8), c = s.p[i % 6]; if (k <= 0) { return; } R(g, x + 1, y + 1, (w > h ? k : 1) * w - 2, (w > h ? 1 : k) * h - 2, i === 6 ? s.c.muted : s.a(c, 0.85)); const n = V[i][0].split(" "); n.forEach((q, j) => T(g, s, q, x + f * 0.6, y + f * (1 + j * 1.2), { al: "left", serif: 1, col: s.c.panel, a: k * 2 - 1, k: w < 62 ? 0.9 : 1.1 })); T(g, s, V[i][1], x + f * 0.6, y + f * (1 + n.length * 1.25), { al: "left", col: s.c.panel, a: k * 2 - 1, k: 0.9 }); });
    if (u < 0.8) { g.strokeStyle = s.c.line; g.strokeRect(f, f, s.w - 2 * f, s.h - 2 * f); }
  },
}, {
  name: "Treemap zooms into a branch", group: G4, note: "One branch grows until it fills the frame while its own parts take shape, then the view zooms out. Made-up tree.",
  init(s) { const m = 8, W = s.w - 2 * m, H = s.h - 2 * m, v = TREE.map((b) => sum(b[1])); s.st.b = squarify(v, m, m, W, H); s.st.k = s.st.b.map(([x, y, w, h], i) => squarify(TREE[i][1], x, y, w, h)); s.st.m = m; },
  draw(g, t, s) {
    const c = 5.5, i = floor(t / c) % 4, u = t % c, k = sg(u, 0.8, 2.2) - sg(u, 4, 5.3), [bx, by, bw, bh] = s.st.b[i], m = s.st.m, sx = lp(1, (s.w - 2 * m) / bw, k), sy = lp(1, (s.h - 2 * m) / bh, k), ox = lp(0, m - bx * sx, k) , oy = lp(0, m - by * sy, k);
    const X = (x) => x * sx + ox, Y = (y) => y * sy + oy;
    s.st.k.forEach((q, j) => { q.forEach(([x, y, w, h], z) => { R(g, X(x) + 1, Y(y) + 1, w * sx - 2, h * sy - 2, s.a(s.p[j], (j === i ? lp(0.8, 0.85 - z * 0.15, k) : 0.8))); if (j === i) T(g, s, TREE[j][0] + (z + 1) + "  " + TREE[j][1][z], X(x) + w * sx / 2, Y(y) + h * sy / 2, { col: s.c.panel, a: k * 2 - 1, k: 1.2 }); }); const [x, y, w, h] = s.st.b[j]; T(g, s, TREE[j][0], X(x + w / 2), Y(y + h / 2), { col: s.c.panel, a: 1 - 2 * k, k: 1.8, serif: 1 }); });
  },
}, {
  name: "Icicle bends into a sunburst", group: G4, note: "The same tree with straight layers and then with rings; widths turn into angles. Made-up tree.",
  draw(g, t, s) {
    const u = t % 9, k = sg(u, 1.4, 3.6) - sg(u, 6.6, 8.6), f = fs(s), H = (s.h - 2 * f) / 3, m = min(s.w, s.h) * 0.45, tot = 41;
    const node = (a, b, d, col) => { const pt = (q, r) => { const px = [f + q * (s.w - 2 * f), f + r * H], A = q * TAU - PI / 2, B = m * (r / 3), po = [s.w / 2 + B * cos(A), s.h / 2 + B * sin(A)]; return [lp(px[0], po[0], k), lp(px[1], po[1], k)]; }; const n = max(2, ceil((b - a) * 60)), o = []; for (let i = 0; i <= n; i++) o.push(pt(lp(a, b, i / n), d)); for (let i = n; i >= 0; i--) o.push(pt(lp(a, b, i / n), d + 1)); F(g, o, col); S(g, o, s.c.panel, 1.2, true); };
    node(0, 1, 0, s.c.faint); let c = 0; TREE.forEach(([, v], i) => { const w = sum(v); node(c / tot, (c + w) / tot, 1, s.p[i]); let e = c; v.forEach((q, j) => { node(e / tot, (e + q) / tot, 2, s.mix(s.p[i], s.c.panel, 0.25 + j * 0.13)); e += q; }); c += w; });
  },
}, {
  name: "Circles pack tightly by size", group: G4, note: "Each circle, from large to small, takes the free spot touching two others that is closest to the center.",
  init(s) { const rs = rng(38, () => 0.25 + s.rnd() ** 3 * 1).sort((a, b) => b - a), c = [[0, 0, rs[0]], [rs[0] + rs[1], 0, rs[1]]]; for (let i = 2; i < 38; i++) { const r = rs[i]; let best = null, bd = 1e9; for (let a = 0; a < i; a++) for (let b = a + 1; b < i; b++) { const [x0, y0, r0] = c[a], [x1, y1, r1] = c[b], d = hypot(x1 - x0, y1 - y0), p = r0 + r, q = r1 + r; if (d > p + q || d < 1e-6) continue; const m = (p * p - q * q + d * d) / (2 * d), h = sqrt(max(0, p * p - m * m)); for (const z of [1, -1]) { const x = x0 + (m * (x1 - x0) - z * h * (y1 - y0)) / d, y = y0 + (m * (y1 - y0) + z * h * (x1 - x0)) / d, D2 = hypot(x, y * 1.25); if (D2 < bd && c.every((e) => hypot(e[0] - x, e[1] - y) > e[2] + r - 1e-6)) { bd = D2; best = [x, y, r]; } } } c.push(best); } const x0 = min(...c.map((q) => q[0] - q[2])), x1 = max(...c.map((q) => q[0] + q[2])), y0 = min(...c.map((q) => q[1] - q[2])), y1 = max(...c.map((q) => q[1] + q[2])); s.st = { c, x: (x0 + x1) / 2, y: (y0 + y1) / 2, k: min((s.w - 20) / (x1 - x0), (s.h - 20) / (y1 - y0)) }; },
  draw(g, t, s) { const u = t % 9, { c, x, y, k } = s.st; c.forEach(([a, b, r], i) => { const q = sg(u, i * 0.13, i * 0.13 + 0.7) * (1 - lin(u, 8.3, 8.9)), X = s.w / 2 + (a - x) * k, Y = s.h / 2 + (b - y) * k; D(g, X, Y, r * k * q - 1, s.a(s.p[r > 0.9 ? 0 : r > 0.6 ? 3 : r > 0.35 ? 2 : 1], 0.8)); }); },
}, {
  name: "Dendrogram cut at a height", group: G4, note: "Points merge by average distance; where the line cuts the tree decides how many clusters there are.",
  init(s) {
    const C = [[0.25, 0.3], [0.7, 0.25], [0.55, 0.75]], q = rng(21, (i) => [C[i % 3][0] + gauss(s.rnd) * 0.075, C[i % 3][1] + gauss(s.rnd) * 0.075]); let cl0 = q.map((_, i) => ({ m: [i], h: 0 })); const dist = (a, b) => avg(a.m.flatMap((i) => b.m.map((j) => hypot(q[i][0] - q[j][0], q[i][1] - q[j][1]))));
    while (cl0.length > 1) { let b = 1e9, bi, bj; for (let i = 0; i < cl0.length; i++) for (let j = i + 1; j < cl0.length; j++) { const d = dist(cl0[i], cl0[j]); if (d < b) { b = d; bi = i; bj = j; } } const n = { m: [...cl0[bi].m, ...cl0[bj].m], h: b, a: cl0[bi], b: cl0[bj] }; cl0 = cl0.filter((_, i) => i !== bi && i !== bj); cl0.push(n); }
    const root = cl0[0]; let k = 0; const pos = (n) => { if (!n.a) return (n.x = k++); return (n.x = (pos(n.a) + pos(n.b)) / 2); }; pos(root); s.st = { q, root };
  },
  draw(g, t, s) {
    const { q, root } = s.st, f = fs(s), H = root.h * 1.08, c = H * (0.52 + 0.42 * cos((t * TAU) / 12)), p = mk(s, -0.5, 20.5, 0, H, { l: s.w * 0.46 / f, r: 1, t: 1.4, b: 1.4 }), z = min(s.w * 0.4, s.h - 2 * f), cs = [];
    const cutAt = (n) => { if (n.h <= c) cs.push(n); else { cutAt(n.a); cutAt(n.b); } }; cutAt(root); cs.sort((a, b) => min(...a.m) - min(...b.m)); const col = {}; cs.forEach((n, i) => n.m.forEach((m) => (col[m] = s.p[i % 6])));
    const dr = (n) => { if (!n.a) return; const y = p.Y(n.h), C = n.h <= c ? col[n.m[0]] : s.c.faint; S(g, [[p.X(n.a.x), p.Y(n.a.h)], [p.X(n.a.x), y], [p.X(n.b.x), y], [p.X(n.b.x), p.Y(n.b.h)]], C, 1.4); dr(n.a); dr(n.b); }; dr(root);
    L(g, p.l, p.Y(c), p.r, p.Y(c), s.c.ink, 1, [4, 3]); q.forEach((v, i) => D(g, f + v[0] * z, (s.h - z) / 2 + v[1] * z, max(3, f * 0.36), col[i])); T(g, s, cs.length + (cs.length === 1 ? " cluster" : " clusters"), f, s.h - f * 1.1, { al: "left", col: s.c.ink });
  },
}, {
  name: "Tidy tree turns radial", group: G4, note: "Depth becomes radius and order becomes angle, so the many leaves get more room. Made-up tree.",
  init(s) { let k = 0; const mkn = (d) => { const n = { d, c: [] }; const m = d === 0 ? 4 : d === 1 ? 2 + floor(s.rnd() * 3) : d === 2 ? 1 + floor(s.rnd() * 3) : 0; for (let i = 0; i < m; i++) n.c.push(mkn(d + 1)); n.x = m ? (n.c[0].x + n.c[m - 1].x) / 2 : k++; return n; }; s.st.r = mkn(0); s.st.n = k; },
  draw(g, t, s) {
    const u = t % 9, k = sg(u, 1.4, 3.6) - sg(u, 6.6, 8.6), n = s.st.n, f = fs(s), m = min(s.w, s.h) / 2 - f;
    const P = (x, d) => { const a = ((x + 0.5) / n) * TAU - PI, r = (d / 3) * m, q = [f * 1.4 + (d / 3) * (s.w - 2.8 * f), f + ((x + 0.5) / n) * (s.h - 2 * f)]; return [lp(q[0], s.w / 2 + r * cos(a), k), lp(q[1], s.h / 2 + r * sin(a), k)]; };
    const dr = (v, c) => { v.c.forEach((w, i) => { const col = v.d === 0 ? s.p[i] : c, o = []; for (let j = 0; j <= 12; j++) { const q = j / 12, e = q * q * (3 - 2 * q); o.push(P(lp(v.x, w.x, e), v.d + q)); } S(g, o, s.a(col, 0.75), 1.3); dr(w, col); }); const [x, y] = P(v.x, v.d); D(g, x, y, v.d === 0 ? 4 : v.d === 3 ? 2 : 3, c || s.c.ink); }; dr(s.st.r);
  },
}, {
  name: "Mosaic plot splits again and again", group: G4, note: "Titanic: the square is cut by class, then by sex, then by survival; every area is a number of people.",
  draw(g, t, s) {
    const u = t % 10, f = fs(s), x0 = f * 1.2, y0 = f * 2.6, W = s.w - f * 2.4, H = s.h - f * 5, a = sg(u, 0.5, 1.6), b = sg(u, 2, 3.2), c = sg(u, 3.8, 5), o = 1 - sg(u, 9.2, 9.9); let x = x0;
    TSURV.forEach((q, i) => { const n = q.map((r) => r[1] + r[2]), N = sum(n), w = (W * N) / 2201, gap = 3 * a * o; let y = y0; q.forEach((r, j) => { const h = (H * n[j]) / N, G = 3 * b * o, sv = (r[1] / n[j]) * w, base = s.mix(s.c.accent, j ? s.p[2] : s.c.accent, b * o); R(g, x + gap / 2, y + G / 2, w - gap, h - G, s.a(base, lp(0.85, 0.28, c * o))); if (c * o > 0) R(g, x + gap / 2, y + G / 2, max(0, sv - gap) * c * o, h - G, base); y += h; }); T(g, s, TIT[i][0], x + w / 2, s.h - f * 1.2, { a: a * o, k: 0.95 }); x += w; });
    cap(g, s, c > 0.5 ? "dark = survived" : b > 0.5 ? "men above, women below" : a > 0.5 ? "by class" : "2201 people");
  },
}, {
  name: "Parliament seats fill an arc", group: G4, note: "Seats sit on concentric half circles and are taken party by party by angle. Made-up result of 150 seats.",
  init(s) { const o = [], rows = 7, r0 = 0.42; const L0 = rng(rows, (i) => r0 + ((1 - r0) * i) / (rows - 1)), T0 = sum(L0); let left = 150; L0.forEach((r, i) => { const n = i === rows - 1 ? left : round((150 * r) / T0); left -= n; for (let j = 0; j < n; j++) o.push([PI - (PI * j) / (n - 1), r]); }); s.st.o = o.sort((a, b) => b[0] - a[0] || a[1] - b[1]); },
  draw(g, t, s) {
    const u = t % 9, f = fs(s), V = [52, 21, 9, 25, 43], Rr = min(s.w / 2 - f * 1.6, s.h - f * 4.4), cy = s.h - f * 2, r = Rr * 0.036; let c = 0, e = 0;
    s.st.o.forEach(([a, q], i) => { while (i >= e + V[c]) { e += V[c]; c++; } const k = sg(u, i * 0.028, i * 0.028 + 0.5); D(g, s.w / 2 + cos(a) * q * Rr, cy - sin(a) * q * Rr, r, s.mix(s.c.line, s.p[[1, 2, 5, 3, 0][c]], k)); });
    const n = min(150, floor(u / 0.028)); T(g, s, n, s.w / 2, cy - f * 1.4, { k: 2.2, serif: 1, col: s.c.ink }); T(g, s, "76 for a majority", s.w / 2, cy + f * 1.25, { col: n >= 76 ? s.c.accent : s.c.faint }); L(g, s.w / 2, cy - Rr * 1.1, s.w / 2, cy - Rr * 0.36, s.a(s.c.ink, 0.35), 1, [3, 3]);
  },
}, {
  name: "UpSet plot of three sets", group: G4, note: "Multiples of 2, 3 and 5 up to 60: each number falls into its exact combination of sets, better than a crowded Venn diagram.",
  src: "https://upset.app/",
  init(s) { const c = [1, 2, 3, 4, 5, 6, 7], m = rng(60, (i) => { const n = i + 1; return (n % 2 ? 0 : 1) + (n % 3 ? 0 : 2) + (n % 5 ? 0 : 4); }), cnt = c.map((q) => m.filter((x) => x === q).length), o = [...c].sort((a, b) => cnt[b - 1] - cnt[a - 1]); s.st = { m, cnt, o }; },
  draw(g, t, s) {
    const { m, cnt, o } = s.st, u = t % 10, f = fs(s), l = f * 3, w = (s.w - l - f) / 7, yb = s.h - f * 6.2, h = (yb - f * 3.2) / 16, q = {};
    o.forEach((c, i) => { const x = l + w * (i + 0.5); [1, 2, 4].forEach((b, j) => { const y = yb + f * (1.5 + j * 1.6); D(g, x, y, f * 0.42, c & b ? s.c.ink : s.c.line); }); const on = [0, 1, 2].filter((j) => c & (1 << j)); L(g, x, yb + f * (1.5 + on[0] * 1.6), x, yb + f * (1.5 + on[on.length - 1] * 1.6), s.c.ink, 2); T(g, s, cnt[c - 1], x, yb - h * cnt[c - 1] - f * 0.8, { a: lin(u, 7, 7.6), col: s.c.ink }); });
    [2, 3, 5].forEach((n, j) => T(g, s, "×" + n, f * 1, yb + f * (1.5 + j * 1.6), { al: "left", col: s.c.ink })); L(g, l, yb, s.w - f, yb, s.c.faint);
    m.forEach((c, i) => { const k = sg(u, i * 0.1, i * 0.1 + 0.8); if (!c) { if (k > 0 && k < 1) T(g, s, i + 1, lp(f * 2, s.w, k), f * 1.4, { a: 1 - k, k: 0.9, col: s.c.faint }); return; } const e = (q[c] = (q[c] || 0) + 1); if (k <= 0) return; const x = l + w * (o.indexOf(c) + 0.5), y = yb - h * (e - 0.5); R(g, lp(f * 4, x, k) - w * 0.32 * k - 1, lp(f * 1.4, y, k) - h * 0.42, w * 0.64 * k + 2, max(1, h * 0.84), s.a(s.c.accent, 0.8)); });
    T(g, s, min(60, floor(u / 0.1) + 1), f, f * 1.4, { al: "left", col: s.c.accent, b: 1 });
  },
}, {
  name: "Venn circles with true areas", group: G4, note: "Circle and overlap areas are solved numerically, so half as much overlap really looks like half.",
  draw(g, t, s) {
    const u = 0.5 - 0.5 * cos((t * TAU) / 9), A = 30, B = 20, o = lp(0, 20, u), f = fs(s), k = min(s.w * 0.029, s.h * 0.05) * 2.5, r1 = sqrt(A / PI), r2 = sqrt(B / PI);
    const ov = (d) => { if (d >= r1 + r2) return 0; if (d <= r1 - r2) return B; const a = 2 * Math.acos((d * d + r1 * r1 - r2 * r2) / (2 * d * r1)), b = 2 * Math.acos((d * d + r2 * r2 - r1 * r1) / (2 * d * r2)); return (r1 * r1 * (a - sin(a)) + r2 * r2 * (b - sin(b))) / 2; }; let lo = r1 - r2, hi = r1 + r2; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (ov(m) > o) lo = m; else hi = m; } const d = lo, x0 = s.w / 2 - ((d + r2 - r1) / 2) * k, y = s.h * 0.46;
    D(g, x0, y, r1 * k, s.a(s.p[0], 0.4)); D(g, x0 + d * k, y, r2 * k, s.a(s.p[1], 0.4)); O(g, x0, y, r1 * k, s.p[0], 1.6); O(g, x0 + d * k, y, r2 * k, s.p[1], 1.6);
    T(g, s, "A 30", f, s.h - f * 1.2, { al: "left", col: s.p[0] }); T(g, s, "both " + o.toFixed(0), s.w / 2, s.h - f * 1.2, { col: s.c.ink }); T(g, s, "B 20", s.w - f, s.h - f * 1.2, { al: "right", col: s.p[1] });
  },
});

const G5 = "Flows and networks";
const KAR = [[0, [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 17, 19, 21, 31]], [1, [2, 3, 7, 13, 17, 19, 21, 30]], [2, [3, 7, 8, 9, 13, 27, 28, 32]], [3, [7, 12, 13]], [4, [6, 10]], [5, [6, 10, 16]], [6, [16]], [8, [30, 32, 33]], [9, [33]], [13, [33]], [14, [32, 33]], [15, [32, 33]], [18, [32, 33]], [19, [33]], [20, [32, 33]], [22, [32, 33]], [23, [25, 27, 29, 32, 33]], [24, [25, 27, 31]], [25, [31]], [26, [29, 33]], [27, [33]], [28, [31, 33]], [29, [32, 33]], [30, [32, 33]], [31, [32, 33]], [32, [33]]].flatMap(([a, b]) => b.map((c) => [a, c]));
const SIDE = rng(34, (i) => ([0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 16, 17, 19, 21].includes(i) ? 0 : 1));
const DEG = rng(34, (i) => KAR.filter((e) => e.includes(i)).length);
// Force layout run ahead of time; frames kept for playback.
const forces = (n, E, rnd, steps, rec) => { const x = rng(n, () => (rnd() - 0.5) * 2), y = rng(n, () => (rnd() - 0.5) * 2), out = [[...x, ...y]]; for (let q = 0; q < steps; q++) { const fx = Array(n).fill(0), fy = Array(n).fill(0), T0 = 0.09 * (1 - q / steps) + 0.004; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = x[i] - x[j], dy = y[i] - y[j], d = dx * dx + dy * dy + 1e-3, k = 0.035 / d; fx[i] += dx * k; fy[i] += dy * k; fx[j] -= dx * k; fy[j] -= dy * k; } for (const [a, b] of E) { const dx = x[a] - x[b], dy = y[a] - y[b], d = hypot(dx, dy) * 1.5; fx[a] -= dx * d; fy[a] -= dy * d; fx[b] += dx * d; fy[b] += dy * d; } for (let i = 0; i < n; i++) { fx[i] -= x[i] * 0.35; fy[i] -= y[i] * 0.5; const m = hypot(fx[i], fy[i]) + 1e-9, z = min(m, T0) / m; x[i] += fx[i] * z; y[i] += fy[i] * z; } if (q % rec === 0) out.push([...x, ...y]); } out.push([...x, ...y]); return out; };
const bez = (g, x0, y0, x1, y1, w0, w1, col) => { const m = (x0 + x1) / 2; g.fillStyle = col; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(m, y0, m, y1, x1, y1); g.lineTo(x1, y1 + w1); g.bezierCurveTo(m, y1 + w1, m, y0 + w0, x0, y0 + w0); g.fill(); };
const fitF = (s, fr, m) => { const n = fr.length / 2, xs = fr.slice(0, n), ys = fr.slice(n), a = min(...xs), b = max(...xs), c = min(...ys), d = max(...ys); return (i, q) => [m + ((q[i] - a) / (b - a)) * (s.w - 2 * m), m + ((q[i + n] - c) / (d - c)) * (s.h - 2 * m)]; };

items.push({
  name: "Sankey of sunlight on Earth", group: G5, note: "Of 100 units of sunlight 29 are reflected, 23 warm the air and 48 reach the surface, then leave as heat, vapor and rising air.",
  src: "https://earthobservatory.nasa.gov/features/EnergyBalance",
  draw(g, t, s) {
    const u = t % 12, f = fs(s), x = [f * 1, s.w * 0.42, s.w * 0.7], bw = f * 0.7, y0 = f * 1.2, H = s.h - f * 3.4, k = H / 112, N = [["reflected", 29, s.c.faint], ["air", 23, s.p[3]], ["surface", 48, s.p[1]]]; let a = y0 + 6 * k, b = y0; const e = [sg(u, 0, 1.8), sg(u, 1.6, 3.4)];
    R(g, x[0], y0 + 6 * k, bw, 100 * k, s.p[2]); T(g, s, "sunlight 100", x[0], s.h - f * 0.9, { al: "left", col: s.c.ink });
    g.save(); g.beginPath(); g.rect(0, 0, lp(lp(x[0] + bw + 6, x[1] + bw, e[0]), s.w, e[1]), s.h); g.clip(); const Q = [];
    N.forEach(([n, v, c], i) => { bez(g, x[0] + bw, a, x[1], b, v * k, v * k, s.a(c, 0.35)); Q.push([x[0] + bw, a, x[1], b, v, c]); R(g, x[1], b, bw, v * k, c); if (i < 2) T(g, s, n + " " + v, x[1] + bw + f * 0.5, b + (v * k) / 2, { al: "left", col: s.c.ink }); else { let q = b, z = b - 6 * k; [["vapor 25", 25], ["heat 17", 17], ["rising air 5", 5]].forEach(([m, w], j) => { bez(g, x[1] + bw, q, x[2], z, w * k, w * k, s.a(s.p[1], 0.25)); Q.push([x[1] + bw, q, x[2], z, w, s.p[1]]); R(g, x[2], z, bw * 0.6, w * k, s.p[1]); T(g, s, m, x[2] + bw, z + (w * k) / 2, { al: "left", k: 0.95 }); q += w * k; z += w * k + 4.5 * k; }); } a += v * k; b += v * k + 6 * k; });
    Q.forEach(([xa, ya, xb, yb, v, c], i) => { for (let j = 0; j < v / 4; j++) { const q = (t * 0.3 + j * 0.618 + i * 0.3) % 1, m = q * q * (3 - 2 * q), of = (((j * 0.755) % 1) * 0.8 + 0.1) * v * k; D(g, lp(xa, xb, q), lp(ya, yb, m) + of, 1.4, s.a(c, 0.9)); } }); g.restore();
  },
}, {
  name: "Alluvial flows of the Titanic", group: G5, note: "2201 people pass through class, sex and survival; each band keeps its color so groups can be followed.",
  draw(g, t, s) {
    const u = t % 10, f = fs(s), y0 = f * 2.4, H = s.h - f * 3.4, k = H / 2201 * 0.88, X = [f * 1, s.w * 0.48, s.w - f * 1.8], bw = f * 0.8, gap = (n) => (H * 0.12) / (n - 1), e = 0.12 + 0.88 * sg(u, 0, 4.4);
    const cl4 = TIT.map((q) => q[1] + q[2]), c0 = [], sx = [1731, 470], c1 = [], sv = [711, 1490], c2 = []; let a = y0; cl4.forEach((v) => { c0.push(a); a += v * k + gap(4); }); a = y0; sx.forEach((v) => { c1.push(a); a += v * k + gap(2); }); a = y0; sv.forEach((v) => { c2.push(a); a += v * k + gap(2); });
    const l0 = [...c0], l1 = [...c1], l2 = [...c2]; g.save(); g.beginPath(); g.rect(0, 0, s.w * e, s.h); g.clip();
    for (let j = 0; j < 2; j++) TSURV.forEach((q, i) => { const n = q[j][1] + q[j][2]; bez(g, X[0] + bw, l0[i], X[1], l1[j], n * k, n * k, s.a(s.p[i], 0.4)); l0[i] += n * k; l1[j] += n * k; });
    for (let z = 0; z < 2; z++) for (let j = 0; j < 2; j++) TSURV.forEach((q, i) => { const n = q[j][1 + z]; let of = 0; for (let ii = 0; ii < i; ii++) of += TSURV[ii][j][1] + TSURV[ii][j][2]; const ys = c1[j] + (of + (z ? q[j][1] : 0)) * k; bez(g, X[1] + bw, ys, X[2], l2[z], n * k, n * k, s.a(s.p[i], 0.4)); l2[z] += n * k; });
    cl4.forEach((v, i) => { R(g, X[0], c0[i], bw, v * k, s.p[i]); T(g, s, TIT[i][0], X[0] + bw + 5, c0[i] + (v * k) / 2, { al: "left", col: s.c.ink }); }); sx.forEach((v, i) => { R(g, X[1], c1[i], bw, v * k, s.c.muted); T(g, s, ["men", "women"][i], X[1] + bw + 5, c1[i] + (v * k) / 2, { al: "left", col: s.c.ink }); }); sv.forEach((v, i) => { R(g, X[2], c2[i], bw, v * k, i ? s.c.faint : s.c.ink); T(g, s, ["alive", "died"][i], X[2] - 5, c2[i] + (v * k) / 2, { al: "right", col: s.c.ink }); }); g.restore();
    [["class", X[0], "left"], ["sex", X[1], "left"], ["outcome", X[2] + bw, "right"]].forEach(([n, x, al]) => T(g, s, n, x, f * 1.2, { al, serif: 1, it: 1, k: 1.1 }));
  },
}, {
  name: "Chord diagram from a table", group: G5, note: "Hair color on the left arc, eye color on the right; each ribbon is one cell of the table (592 students). Hover a group to focus.",
  draw(g, t, s) {
    const f = fs(s), cx = s.w / 2, cy = s.h / 2, Rr = min(s.w * 0.36, s.h * 0.41), u = t % 12, pad = 0.05, tot = 592 * 2, sc = (TAU - 8 * pad) / tot, rows = HE.map(sum), cols = rng(4, (j) => sum(HE.map((r) => r[j]))), A = [], B = []; let a = PI / 2 + pad / 2; rows.forEach((v) => { A.push([a, a + v * sc]); a += v * sc + pad; }); let b = -PI / 2 + pad / 2; for (const j of [0, 1, 2, 3]) { B[j] = [b, b + cols[j] * sc]; b += cols[j] * sc + pad; }
    const hc = [s.c.ink, "#8a5a38", s.p[1], s.p[2]], ec = ["#8a5a38", s.p[3], s.p[2], s.p[5]]; let foc = u > 3 ? floor((u - 3) / 1.8) : -1; if (foc > 3) foc = -1; if (s.mx !== null) { const an = (atan2(s.my - cy, s.mx - cx) + TAU) % TAU; foc = A.findIndex((q) => an >= q[0] && an <= q[1]); }
    const ra = A.map((q) => q[1]), ca = B.map((q) => q[0]); s.st.f = s.st.f || [1, 1, 1, 1];
    HE.forEach((r, i) => { s.st.f[i] += ((foc < 0 || foc === i ? 1 : 0.12) - s.st.f[i]) * 0.1; r.forEach((v, j) => { const k = 0.1 + 0.9 * sg(u, (i * 4 + j) * 0.1, 0.9 + (i * 4 + j) * 0.1), a1 = ra[i], a0 = a1 - v * sc; ra[i] = a0; const b0 = ca[j], b1 = b0 + v * sc; ca[j] = b1; const r0 = Rr * 0.95; g.beginPath(); g.arc(cx, cy, r0, a0, a1); g.quadraticCurveTo(cx, cy, cx + r0 * cos(b0), cy + r0 * sin(b0)); g.arc(cx, cy, r0, b0, b1); g.quadraticCurveTo(cx, cy, cx + r0 * cos(a0), cy + r0 * sin(a0)); g.fillStyle = s.a(hc[i], 0.5 * k * s.st.f[i]); g.fill(); }); });
    const lab = (q, c, n) => { F(g, arcBand(cx, cy, Rr * 0.97, Rr * 1.05, q[0], q[1]), c); const m = (q[0] + q[1]) / 2; T(g, s, n, cx + cos(m) * (Rr * 1.05 + f * 0.7), cy + sin(m) * (Rr * 1.05 + f * 0.8), { al: cos(m) > 0.2 ? "left" : cos(m) < -0.2 ? "right" : "center", k: 0.95 }); }; A.forEach((q, i) => lab(q, hc[i], HAIR[i])); B.forEach((q, j) => lab(q, ec[j], EYE[j]));
  },
}, {
  name: "Force layout untangles a karate club", group: G5, note: "Zachary's karate club: springs pull friends together and all members push apart. Color is the side after the club split.",
  init(s) { s.st.f = forces(34, KAR, s.rnd, 420, 3); },
  draw(g, t, s) { const u = t % 9, { f } = s.st, q = ez(u / 5.5 * 0.5 + 0.5) * 2 - 1, k = cl(q) * (f.length - 1.001), i = floor(k), fr = f[i].map((v, j) => lp(v, f[i + 1][j], k - i)), P = fitF(s, fr, fs(s) * 1.4), xy = rng(34, (j) => P(j, fr)); for (const [a, b] of KAR) L(g, ...xy[a], ...xy[b], s.a(SIDE[a] === SIDE[b] ? s.p[SIDE[a]] : s.c.muted, 0.35), 1); xy.forEach((v, j) => { D(g, v[0], v[1], (2 + sqrt(DEG[j]) * 1.35) * (fs(s) / 9.5), s.c.panel); D(g, v[0], v[1], (1.2 + sqrt(DEG[j]) * 1.3) * (fs(s) / 9.5), s.p[SIDE[j]]); }); },
}, {
  name: "Arc diagram changes its order", group: G5, note: "The same network on a line, sorted by number of friends and then by side: a good order makes the arcs short.",
  init(s) { s.st.a = rng(34).sort((a, b) => DEG[b] - DEG[a] || a - b); s.st.b = rng(34).sort((a, b) => SIDE[a] - SIDE[b] || (SIDE[a] ? DEG[a] - DEG[b] : DEG[b] - DEG[a])); },
  draw(g, t, s) { const u = t % 9, f = fs(s), y = s.h - f * 2.4, w = (s.w - 2 * f) / 34, X = rng(34, (i) => f + w * (lp(s.st.a.indexOf(i), s.st.b.indexOf(i), sg(u, 1.4 + i * 0.02, 3.6 + i * 0.02) - sg(u, 6.4 + i * 0.02, 8.2 + i * 0.02)) + 0.5)); let L0 = 0; for (const [a, b] of KAR) { const x0 = min(X[a], X[b]), x1 = max(X[a], X[b]), r = (x1 - x0) / 2; L0 += (x1 - x0) / w; g.strokeStyle = s.a(SIDE[a] === SIDE[b] ? s.p[SIDE[a]] : s.c.muted, 0.45); g.lineWidth = 1.1; g.beginPath(); g.ellipse(x0 + r, y, r, r * min(1, (y - f * 2.4) / (s.w / 2)), 0, PI, TAU); g.stroke(); } X.forEach((x, i) => D(g, x, y, min(w * 0.42, 1.2 + sqrt(DEG[i])), s.p[SIDE[i]])); cap(g, s, u > 2.4 && u < 7.2 ? "ordered by side" : "ordered by degree"); T(g, s, "mean arc " + (L0 / 78).toFixed(1), s.w - f, s.h - f, { al: "right" }); },
}, {
  name: "Network becomes a matrix", group: G5, note: "Nodes line up on the edges of a table and every link flies to its cell, where dense groups turn into blocks.",
  init(s) { const f = forces(34, KAR, s.rnd, 380, 400); s.st.f = f[f.length - 1]; s.st.P = fitF(s, s.st.f, fs(s) * 1.4); s.st.o = rng(34).sort((a, b) => SIDE[a] - SIDE[b] || (SIDE[a] ? DEG[a] - DEG[b] : DEG[b] - DEG[a])); },
  draw(g, t, s) {
    const u = t % 10, k = sg(u, 1.6, 3.6) - sg(u, 7.6, 9.6), m = min(s.w, s.h) - fs(s) * 2.6, c = m / 34, x0 = (s.w - m) / 2 + c, y0 = (s.h - m) / 2 + c, xy = rng(34, (i) => s.st.P(i, s.st.f)), I = []; s.st.o.forEach((v, i) => (I[v] = i)); const e = sg(k, 0, 0.7), q = sg(k, 0.35, 1);
    if (k > 0) { g.strokeStyle = s.a(s.c.line, k); g.lineWidth = 1; g.strokeRect(x0, y0, m, m); }
    for (const [a, b] of KAR) { const col = SIDE[a] === SIDE[b] ? s.p[SIDE[a]] : s.c.muted, mx = (xy[a][0] + xy[b][0]) / 2, my = (xy[a][1] + xy[b][1]) / 2; if (e < 1) L(g, lp(xy[a][0], mx, e), lp(xy[a][1], my, e), lp(xy[b][0], mx, e), lp(xy[b][1], my, e), s.a(col, 0.45), 1); if (e > 0) for (const [i, j] of [[a, b], [b, a]]) { const X = lp(mx, x0 + (I[i] + 0.5) * c, q), Y = lp(my, y0 + (I[j] + 0.5) * c, q), z = max(2, c - 0.6) * e; R(g, X - z / 2, Y - z / 2, z, z, s.a(col, 0.85)); } }
    xy.forEach((v, i) => { const z = lp(2 + sqrt(DEG[i]), c * 0.36, k); D(g, lp(v[0], x0 - c, k), lp(v[1], y0 + (I[i] + 0.5) * c, k), z, s.p[SIDE[i]]); if (k > 0.3) D(g, lp(v[0], x0 + (I[i] + 0.5) * c, k), lp(v[1], y0 - c, k), z * k, s.p[SIDE[i]]); });
  },
}, {
  name: "Matrix order reveals hidden blocks", group: G5, note: "Rows and columns of a mixed table are swapped until similar ones are neighbors; the order comes from the Fiedler vector.",
  init(s) { const n = 30, id = rng(n), gr = rng(n, (i) => (i * 7) % 3), M = rng(n, () => Array(n).fill(0)); for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) M[i][j] = M[j][i] = gr[i] === gr[j] ? 0.55 + s.rnd() * 0.45 : abs(gr[i] - gr[j]) === 1 && s.rnd() < 0.25 ? 0.4 : s.rnd() * 0.12; const d = M.map(sum); let v = rng(n, () => s.rnd() - 0.5); for (let q = 0; q < 400; q++) { const m = avg(v); v = v.map((x) => x - m); const w = v.map((x, i) => (45 - d[i]) * x + sum(M[i].map((a, j) => a * v[j]))), l = sqrt(sum(w.map((x) => x * x))); v = w.map((x) => x / l); } const o = [...id].sort((a, b) => v[a] - v[b]); const sw = [], cur = rng(n); o.forEach((x, i) => { const j = cur.indexOf(x); if (j !== i) { [cur[i], cur[j]] = [cur[j], cur[i]]; sw.push([i, j]); } }); s.st = { M, sw, gr, n }; },
  draw(g, t, s) { const { M, sw, gr, n } = s.st, u = (t % 12) - 0.8, dt = 7.5 / sw.length, pos = rng(n), cur = rng(n), m = min(s.w, s.h) - fs(s) * 2, c = m / n, x0 = (s.w - m) / 2, y0 = (s.h - m) / 2; const k = cl(u / dt, 0, sw.length), z = floor(k); for (let i = 0; i < z; i++) { const [a, b] = sw[i]; [cur[a], cur[b]] = [cur[b], cur[a]]; } cur.forEach((v, i) => (pos[v] = i)); if (z < sw.length && k > z) { const [a, b] = sw[z], e = ez(k - z); pos[cur[a]] = lp(a, b, e); pos[cur[b]] = lp(b, a, e); } for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (M[i][j] > 0.03) R(g, x0 + pos[j] * c, y0 + pos[i] * c, c - 0.5, c - 0.5, s.a(gr[i] === gr[j] ? s.p[gr[i]] : s.c.muted, M[i][j] * 0.9)); },
}, {
  name: "Edges bundle along a hierarchy", group: G5, note: "Links bend toward the tree that groups the nodes; a rising bundling strength turns the tangle into streams. Made-up links.",
  src: "https://doi.org/10.1109/TVCG.2006.147",
  init(s) { const G = [12, 9, 14, 8, 11, 10], N = []; let a = 0; const tot = 64 + 6 * 1.5; G.forEach((n, i) => { const st = a; for (let j = 0; j < n; j++) N.push([i, ((a++) / tot) * TAU]); G[i] = ((st + a - 1) / 2 / tot) * TAU; a += 1.5; }); const E = []; while (E.length < 150) { const i = floor(s.rnd() * 64), j = floor(s.rnd() * 64), d = abs(N[i][0] - N[j][0]); if (i !== j && (d === 0 ? s.rnd() < 0.3 : [2, 3].includes(d) || s.rnd() < 0.12)) E.push([i, j]); } s.st = { G, N, E }; },
  draw(g, t, s) { const { G, N, E } = s.st, be = 0.48 - 0.47 * cos((t * TAU) / 10), Rr = min(s.w, s.h) / 2 - fs(s) * 1.1, cx = s.w / 2, cy = s.h / 2, P = (a, r) => [cos(a) * r * Rr, sin(a) * r * Rr]; for (const [i, j] of E) { const a = P(N[i][1], 0.96), b = P(N[j][1], 0.96), c = N[i][0] === N[j][0] ? [a, P(G[N[i][0]], 0.6), b] : [a, P(G[N[i][0]], 0.55), [0, 0], P(G[N[j][0]], 0.55), b], n = c.length, q = c.map((v, z) => [cx + lp(lp(a[0], b[0], z / (n - 1)), v[0], be), cy + lp(lp(a[1], b[1], z / (n - 1)), v[1], be)]); g.strokeStyle = s.a(s.p[N[i][0]], 0.3); g.lineWidth = 1; g.beginPath(); g.moveTo(...q[0]); for (let z = 1; z < n - 1; z++) { const e = z === n - 2 ? q[n - 1] : [(q[z][0] + q[z + 1][0]) / 2, (q[z][1] + q[z + 1][1]) / 2]; g.quadraticCurveTo(...q[z], ...e); } g.stroke(); } N.forEach(([k, a]) => { const p = P(a, 1); D(g, cx + p[0], cy + p[1], 2.2, s.p[k]); }); cap(g, s, "strength"); T(g, s, be.toFixed(2), fs(s) * 1.1, fs(s) * 2.5, { al: "left", col: s.c.accent }); },
}, {
  name: "Funnel loses people step by step", group: G5, note: "Dots move through the steps and leave where they give up; the widths are the counts. Computed from made-up rates.",
  init(s) { const r = [1, 0.62, 0.55, 0.7, 0.8]; s.st.q = rng(260, () => { let d = 1; while (d < 5 && s.rnd() < r[d]) d++; return [d, s.rnd()]; }); },
  draw(g, t, s) { const u = t % 11, q = s.st.q, f = fs(s), n = 5, H = (s.h - f * 2) / n, W = s.w - f * 13, cx = s.w * 0.52, c = Array(6).fill(0); const cnt = rng(5, (i) => q.filter((v) => v[0] > i).length); const N = ["visit", "read", "try", "keep", "share"]; cnt.forEach((v, i) => { const w = (W * v) / 260, w2 = i < 4 ? (W * cnt[i + 1]) / 260 : w; F(g, [[cx - w / 2, f + H * i], [cx + w / 2, f + H * i], [cx + lp(w, w2, 0.9) / 2, f + H * (i + 0.94)], [cx - lp(w, w2, 0.9) / 2, f + H * (i + 0.94)]], s.a(s.c.accent, 0.13)); });
    q.forEach(([d, r], i) => { const z = (u - i * 0.022) / 0.95; if (z < 0) return; const st = min(floor(z), d - 1), e = min(1, z - st), out = st === d - 1 && d < 5 && z > d - 0.5, w = (W * lp(cnt[st], cnt[min(4, st + 1)], e)) / 260; if (z >= st) for (let j = 0; j <= st; j++) c[j]++; if (z > d + 0.4) return; const y = f + H * min(st + e, d === 5 ? 5 : d - 0.35), x = cx + (r - 0.5) * w * 0.94; const o = out ? min(1, (z - d + 0.5) * 1.3) : 0; D(g, x + (r > 0.5 ? 1 : -1) * o * f * 3, y, 1.7, s.a(out ? s.p[1] : s.c.accent, 0.85 * (1 - o))); }); N.forEach((m, i) => { T(g, s, m, f, f + H * (i + 0.4), { al: "left", serif: 1, k: 1.15, col: s.c.ink }); T(g, s, c[i], s.w - f, f + H * (i + 0.4), { al: "right" }); }); },
}, {
  name: "Minard's march to Moscow", group: G5, wide: true, note: "Napoleon's army in 1812 after Minard: the width is the number of living soldiers, the line below the cold on the way back.",
  src: "https://en.wikipedia.org/wiki/Charles_Joseph_Minard",
  draw(g, t, s) { const u = t % 13, f = fs(s), X = (v) => f * 1.6 + ((v - 23.8) / 14.2) * (s.w - f * 3.4), Y = (v) => s.h * 0.08 + ((56 - v) / 2.1) * s.h * 0.56, W = (s.h * 0.15) / 340000, kA = sg(u, 0.1, 4.5), kR = sg(u, 5, 9.5); const xa = lp(24.6, 38, kA), xr = lp(37.8, 23.9, kR); let now = 340000;
    for (const [dir, col, a] of [["A", s.p[2], 0.75], ["R", s.c.ink, 0.85]]) for (let q = 1; q <= 3; q++) { const p = MIN.filter((r) => r[4] === q); g.strokeStyle = s.a(col, a); g.lineCap = "round"; for (let i = 0; i + 1 < p.length; i++) { const A = p[i], B = p[i + 1]; if (B[3] !== dir) continue; let k = dir === "A" ? (A[0] === B[0] ? 1 : (xa - A[0]) / (B[0] - A[0])) : (xr - A[0]) / (B[0] - A[0] || -1); k = B[0] === A[0] ? ((dir === "A" ? xa > A[0] : xr < A[0]) ? 1 : 0) : k; if ((dir === "R" && kR <= 0) || k <= 0) continue; k = min(1, k); g.lineWidth = max(1.2, A[2] * W); g.beginPath(); g.moveTo(X(A[0]), Y(A[1])); g.lineTo(X(lp(A[0], B[0], k)), Y(lp(A[1], B[1], k))); g.stroke(); if (q === 1) now = B[2]; } } g.lineCap = "butt";
    T(g, s, "Moscow", X(37.6), Y(55.9) - f * 1.4, { al: "right", serif: 1, it: 1, k: 1.1, a: kA * 2 - 1, col: s.c.ink }); const ty = (c) => s.h * 0.76 + (-c / 30) * s.h * 0.15; L(g, X(24), ty(0), X(37.7), ty(0), s.c.line); const p = MTEMP.filter((q) => kR > 0 && q[0] >= xr); if (p.length) { S(g, p.map((q) => [X(q[0]), ty(q[1])]), s.p[3], 1.4); p.forEach((q) => D(g, X(q[0]), ty(q[1]), 2, s.p[3])); const e = p[p.length - 1]; T(g, s, e[1] + " °Ré", max(X(e[0]), f * 4), ty(e[1]) + f * 1.1, { col: s.p[3] }); } T(g, s, now.toLocaleString("en-US") + " in the main column", s.w - f, s.h - f * 0.9, { al: "right", col: s.c.ink }); },
}, {
  name: "Markov chain settles into balance", group: G5, note: "300 walkers jump between three states with fixed chances; the crowd sizes approach the stationary shares.",
  init(s) { const P = [[0.8, 0.15, 0.05], [0.2, 0.6, 0.2], [0.1, 0.3, 0.6]]; let v = [1, 0, 0]; for (let i = 0; i < 300; i++) v = [0, 1, 2].map((j) => sum(v.map((x, k) => x * P[k][j]))); const w = rng(300, () => { const o = [0]; for (let i = 0; i < 16; i++) { let r = s.rnd(), j = 0; while (r > P[o[i]][j] && j < 2) r -= P[o[i]][j++]; o.push(j); } return [o, s.rnd() * TAU, sqrt(s.rnd()), s.rnd() * 0.5]; }); s.st = { P, v, w }; },
  draw(g, t, s) { const { P, v, w } = s.st, u = (t % 15) / 0.92, i = min(15, floor(u)), e = u - i, f = fs(s), z = min(s.w * 0.62, s.h * 0.95), cx = z * 0.56, cy = s.h * 0.55, C = rng(3, (j) => [cx + cos(-PI / 2 + (j * TAU) / 3) * z * 0.31, cy + sin(-PI / 2 + (j * TAU) / 3) * z * 0.31]), rr = z * 0.14, c = [0, 0, 0]; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== b) L(g, ...C[a], ...C[b], s.a(s.c.faint, 0.35), 1 + P[a][b] * 8); C.forEach((q, j) => { D(g, ...q, rr, s.c.raised); O(g, ...q, rr, s.p[j], 1.5); });
    w.forEach(([o, a, r, d]) => { const A = o[i], B = o[i + 1] ?? A, k = ez((e - d) / 0.5); c[k > 0.5 ? B : A]++; const off = [cos(a) * r * rr * 0.9, sin(a) * r * rr * 0.9]; D(g, lp(C[A][0], C[B][0], k) + off[0], lp(C[A][1], C[B][1], k) + off[1], 1.5, s.a(s.mix(s.p[A], s.p[B], k), 0.85)); }); const x0 = z * 1.12, W = (s.w - x0 - f) / 3, H = s.h * 0.62, yb = s.h - f * 2; C.forEach((_, j) => { const h = (H * c[j]) / 300; R(g, x0 + W * j + 2, yb - h, W - 4, h, s.a(s.p[j], 0.75)); L(g, x0 + W * j, yb - H * v[j], x0 + W * (j + 1), yb - H * v[j], s.c.ink, 1.4, [3, 2]); T(g, s, c[j], x0 + W * (j + 0.5), yb + f, {}); }); L(g, x0, yb, s.w - f, yb, s.c.faint); T(g, s, "step " + i, x0, f * 1.4, { al: "left", col: s.c.ink }); },
}, {
  name: "Hive plot on three axes", group: G5, note: "A network without layout luck: members sit on an axis by group and at a radius by number of friends.",
  draw(g, t, s) { const u = t % 9, cx = s.w / 2, cy = s.h * 0.58, Rr = min(s.w * 0.48, s.h * 0.5), G = (i) => (DEG[i] >= 6 ? 0 : SIDE[i] ? 1 : 2), ax3 = [-PI / 2, PI / 6, (5 * PI) / 6], pos = []; const N = [[], [], []]; rng(34).sort((a, b) => DEG[a] - DEG[b] || a - b).forEach((i) => N[G(i)].push(i)); N.forEach((l, a) => l.forEach((i, j) => (pos[i] = [ax3[a], Rr * (0.16 + (0.82 * j) / max(1, l.length - 1))]))); ax3.forEach((a) => L(g, cx + cos(a) * Rr * 0.12, cy + sin(a) * Rr * 0.12, cx + cos(a) * Rr, cy + sin(a) * Rr, s.c.faint, 1.4));
    KAR.forEach(([a, b], q) => { const k = 0.1 + 0.9 * sg(u, 0.3 + q * 0.05, 1.2 + q * 0.05), [A, r0] = pos[a], [B, r1] = pos[b]; let d = B - A; while (d > PI) d -= TAU; while (d < -PI) d += TAU; if (abs(d) < 0.01) d = 0; const o = rng(21, (i) => { const z = i / 20, e = z * z * (3 - 2 * z), an = A + d * e + (d === 0 ? sin(z * PI) * 0.16 : 0), r = lp(r0, r1, e); return [cx + cos(an) * r, cy + sin(an) * r]; }); S(g, cut(o, k), s.a(SIDE[a] === SIDE[b] ? s.p[SIDE[a]] : s.c.muted, 0.45), 1.1); }); pos.forEach(([a, r], i) => D(g, cx + cos(a) * r, cy + sin(a) * r, 2.6, s.p[SIDE[i]])); const f = fs(s); cap(g, s, "top axis:"); T(g, s, "6 friends or more", f * 1.1, f * 2.5, { al: "left" }); },
});

const G6 = "Many dimensions";
const IL = ["sepal length", "sepal width", "petal length", "petal width"], ILO = [43, 20, 10, 1], IHI = [79, 44, 69, 25];
const zI = IRIS.map((r) => r.map((v, j) => (v - ILO[j]) / (IHI[j] - ILO[j])));
const corr = (a, b) => fit(a.map((x, i) => [x, b[i]])).r;

items.push({
  name: "Parallel coordinates trace each flower", group: G6, note: "Each iris flower is one line across four scales; the three species part at the petal axes.",
  draw(g, t, s) { const u = t % 9, p = mk(s, 0, 3, 0, 1, { l: 2.6, r: 2.6, t: 1.6, b: 2.8 }); zI.forEach((z, i) => { const k = 0.05 + 0.95 * sg(u, 0.2 + (i % 50) * 0.02 + floor(i / 50) * 1.2, 1.8 + (i % 50) * 0.02 + floor(i / 50) * 1.2); S(g, cut(z.map((v, j) => [p.X(j), p.Y(v)]), k), s.a(s.p[floor(i / 50)], 0.35), 1); }); IL.forEach((n, j) => { L(g, p.X(j), p.t, p.X(j), p.b, s.c.muted, 1); const [a, b] = n.split(" "); T(g, s, a, p.X(j), p.b + p.f, { k: 0.95 }); T(g, s, b, p.X(j), p.b + p.f * 2.1, { k: 0.95 }); T(g, s, IHI[j] / 10, p.X(j), p.t - p.f * 0.8, { col: s.c.faint, k: 0.9 }); }); },
}, {
  name: "Parallel axes trade places", group: G6, note: "Two axes swap and the crossings change: the order decides which relations can be seen.",
  init(s) { s.st.o = [[0, 1, 2, 3], [1, 0, 2, 3], [1, 2, 0, 3], [2, 1, 0, 3], [2, 0, 1, 3], [0, 2, 1, 3]]; },
  draw(g, t, s) { const c = 3, i = floor(t / c) % 6, k = sg(t % c, 1, 2.4), A = s.st.o[i], B = s.st.o[(i + 1) % 6], p = mk(s, 0, 3, 0, 1, { l: 2.6, r: 2.6, t: 1.6, b: 2.8 }), x = rng(4, (j) => p.X(lp(A.indexOf(j), B.indexOf(j), k))), o = rng(4).sort((a, b) => x[a] - x[b]); zI.forEach((z, q) => { if (q % 2 === 0) S(g, o.map((j) => [x[j], p.Y(z[j])]), s.a(s.p[floor(q / 50)], 0.4), 1); }); IL.forEach((n, j) => { L(g, x[j], p.t, x[j], p.b, A[j] !== B[j] ? s.c.ink : s.c.muted, 1.2); const [a, b] = n.split(" "), mv = A.indexOf(j) !== B.indexOf(j) && k > 0.1 && k < 0.9 ? 0.25 : 1; T(g, s, a, x[j], p.b + p.f, { k: 0.95, a: mv }); T(g, s, b, x[j], p.b + p.f * 2.1, { k: 0.95, a: mv }); }); },
}, {
  name: "Scatter matrix with a moving brush", group: G6, note: "All pairs of four measures at once; points inside the brush light up in every panel. Move the pointer to brush.",
  draw(g, t, s) { const m = 6, W = (s.w - 2 * m) / 4, H = (s.h - 2 * m) / 4, q = 3; let ci = 2, cj = 3, bx = 0.5 + 0.4 * sin(t * 0.7), by = 0.5 + 0.4 * sin(t * 0.7 + 0.35); if (s.mx !== null) { ci = cl(floor((s.mx - m) / W), 0, 3); cj = cl(floor((s.my - m) / H), 0, 3); if (ci !== cj) { bx = (s.mx - m - ci * W) / W; by = 1 - (s.my - m - cj * H) / H; } else { ci = 2; cj = 3; } } const on = zI.map((z) => abs(z[ci] - bx) < 0.17 && abs(z[cj] - by) < 0.17); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = m + i * W, y = m + j * H; g.strokeStyle = s.c.line; g.lineWidth = 1; g.strokeRect(x + 1, y + 1, W - 2, H - 2); if (i === j) { const [a, b] = IL[i].split(" "); T(g, s, a, x + W / 2, y + H / 2 - fs(s) * 0.6, { serif: 1, k: 1.1, col: s.c.ink }); T(g, s, b, x + W / 2, y + H / 2 + fs(s) * 0.6, { serif: 1, k: 1.1, col: s.c.ink }); continue; } for (let pass = 0; pass < 2; pass++) for (let n = 0; n < 150; n++) if (on[n] === !!pass) { g.fillStyle = pass ? s.p[floor(n / 50)] : s.a(s.c.faint, 0.35); const r = pass ? 2.4 : 1.6; g.fillRect(x + q + zI[n][i] * (W - 2 * q) - r / 2, y + H - q - zI[n][j] * (H - 2 * q) - r / 2, r, r); } } g.save(); g.beginPath(); g.rect(m + ci * W, m + cj * H, W, H); g.clip(); g.strokeStyle = s.c.ink; g.lineWidth = 1.2; g.strokeRect(m + ci * W + (bx - 0.17) * W, m + (cj + 1) * H - (by + 0.17) * H, 0.34 * W, 0.34 * H); g.restore(); },
}, {
  name: "Radar outline changes species", group: G6, note: "Mean flower of each iris species on four axes; the outline moves from one to the next.",
  draw(g, t, s) { const c = 3, i = floor(t / c) % 3, k = sg(t % c, 1.3, 2.7), M = rng(3, (q) => rng(4, (j) => avg(zI.slice(q * 50, q * 50 + 50).map((z) => z[j])))), f = fs(s), cx = s.w / 2, cy = s.h / 2, Rr = min(s.w, s.h) / 2 - f * 2.4, P = (j, r) => [cx + cos(-PI / 2 + (j * PI) / 2) * r * Rr, cy + sin(-PI / 2 + (j * PI) / 2) * r * Rr]; for (const r of [0.25, 0.5, 0.75, 1]) S(g, rng(4, (j) => P(j, r)), s.c.line, 1, true); rng(4, (j) => L(g, cx, cy, ...P(j, 1), s.c.line)); M.forEach((m, q) => S(g, m.map((v, j) => P(j, v)), s.a(s.p[q], 0.35), 1, true)); const col = s.mix(s.p[i], s.p[(i + 1) % 3], k), o = rng(4, (j) => P(j, lp(M[i][j], M[(i + 1) % 3][j], k))); F(g, o, s.a(col, 0.25)); S(g, o, col, 2, true); o.forEach((q) => D(g, ...q, 3, col)); T(g, s, IL[0], cx, cy - Rr - f, {}); T(g, s, IL[2], cx, cy + Rr + f, {}); ["sepal", "width"].forEach((q, j) => T(g, s, q, cx + Rr + f * 0.6, cy + f * (j * 1.1 - 0.55), { al: "left" })); ["petal", "width"].forEach((q, j) => T(g, s, q, cx - Rr - f * 0.6, cy + f * (j * 1.1 - 0.55), { al: "right" })); cap(g, s, SPE[k > 0.5 ? (i + 1) % 3 : i], 1, col); },
}, {
  name: "Ternary path of three causes", group: G6, note: "Shares that add up to one live in a triangle: British army deaths by disease, wounds and other causes, month by month 1854-1856.",
  draw(g, t, s) { const u = t % 12, f = fs(s), a = min((s.w - f * 7) , (s.h - f * 4.6) / 0.866), cx = s.w / 2, y1 = s.h - f * 1.9, V = [[cx, y1 - a * 0.866], [cx - a / 2, y1], [cx + a / 2, y1]], P = (r) => { const q = sum(r); return [0, 1].map((k) => (r[0] * V[0][k] + r[1] * V[1][k] + r[2] * V[2][k]) / q); }; for (let i = 1; i < 5; i++) { const q = i / 5; L(g, ...P([q, 1 - q, 0]), ...P([q, 0, 1 - q]), s.c.line); L(g, ...P([1 - q, q, 0]), ...P([0, q, 1 - q]), s.c.line); L(g, ...P([1 - q, 0, q]), ...P([0, 1 - q, q]), s.c.line); } S(g, V, s.c.muted, 1.2, true); const pts = NIG.map((r) => P([r[1], r[2], r[3]])), k = 0.05 + 0.95 * cl(u / 9), o = cut(pts, k), n = min(23, floor(k * 23)); S(g, o, s.a(s.p[1], 0.5), 1.2); o.slice(0, n + 1).forEach((q, i) => D(g, q[0], q[1], 1.6 + sqrt(sum(NIG[i].slice(1))) * 0.13, s.a(s.p[1], 0.6))); D(g, ...o[o.length - 1], 3, s.c.ink); T(g, s, "disease", cx, V[0][1] - f * 0.9, { col: s.c.ink }); T(g, s, "wounds", V[1][0], y1 + f, { col: s.c.ink }); T(g, s, "other", V[2][0], y1 + f, { col: s.c.ink }); T(g, s, NIG[n][0] + " " + (n < 9 ? 1854 : n < 21 ? 1855 : 1856), f, f * 1.2, { al: "left", col: s.p[1] }); },
}, {
  name: "Bubble chart of cars", group: G6, note: "Weight, fuel use and power of 32 cars from 1974 in one picture; each bubble's area is horsepower.",
  draw(g, t, s) { const u = t % 9, p = mk(s, 1.2, 5.8, 8, 37); ax(g, s, p, [2, 3, 4, 5], [10, 20, 30]); [...CARS].sort((a, b) => b[4] - a[4]).forEach((c, i) => { const k = sg(u, 0.1 + i * 0.05, 1.2 + i * 0.05) * (1 - lin(u, 8.4, 8.95)), r = sqrt(c[4]) * p.f * 0.115 * k, q = [4, 6, 8].indexOf(c[2]), x = p.X(c[6]), y = p.Y(c[1]); D(g, x, y, r, s.a(s.p[q], 0.45)); O(g, x, y, r, s.p[q], 1); }); cap(g, s, "miles per gallon by weight, 1000 lb"); [4, 6, 8].forEach((n, i) => T(g, s, n + " cyl", p.r, p.t + p.f * (0.6 + i * 1.3), { al: "right", col: s.p[i] })); },
}, {
  name: "Month by year heatmap", group: G6, note: "Nottingham temperatures, 1920-1939: 240 numbers in reading order, one cell for each month.",
  draw(g, t, s) { const u = t % 9, p = mk(s, 0, 20, 12, 0, { l: 2.4, t: 1, r: 1 }), w = p.w / 20, h = p.h / 12, n = 240 * (0.04 + 0.96 * cl(u / 5.5)); for (let i = 0; i < n; i++) { const y = floor(i / 12), m = i % 12, q = (NOT[i] - 31) / 36, k = ez((n - i) / 10), c = q < 0.5 ? s.mix(s.p[3], s.c.raised, q * 2) : s.mix(s.c.raised, s.p[1], q * 2 - 1); R(g, p.l + y * w + (w * (1 - k)) / 2, p.t + m * h + (h * (1 - k)) / 2, w * k - 1, h * k - 1, c); } MON.forEach((m, i) => T(g, s, m, p.l - p.f * 0.8, p.t + h * (i + 0.5), { k: 0.95 })); [0, 5, 10, 15].forEach((y) => T(g, s, 1920 + y, p.l + w * (y + 0.5), p.b + p.f)); },
}, {
  name: "Correlation table of ellipses", group: G6, note: "Six measures of 32 cars: a thin ellipse means a strong relation and its tilt gives the sign.",
  init(s) { const N = ["mpg", "disp", "hp", "drat", "wt", "qsec"], I = [1, 3, 4, 5, 6, 7]; s.st.N = N; s.st.C = I.map((a) => I.map((b) => corr(CARS.map((c) => c[a]), CARS.map((c) => c[b])))); },
  draw(g, t, s) { const u = t % 8, f = fs(s), z = min(s.w - f * 5, s.h - f * 2.6), c = z / 6, x0 = (s.w - z) / 2 + f, y0 = f * 2; s.st.N.forEach((n, i) => { T(g, s, n, x0 - f * 0.4, y0 + c * (i + 0.5), { al: "right" }); T(g, s, n, x0 + c * (i + 0.5), y0 - f * 0.8, { k: 0.95 }); for (let j = 0; j < 6; j++) { const k = sg(u, (i + j) * 0.2, 1.4 + (i + j) * 0.2) * (1 - sg(u, 7, 7.9)), r = s.st.C[i][j] * k, a = c * 0.44, col = r > 0 ? s.p[0] : s.p[1], cx = x0 + c * (j + 0.5), cy = y0 + c * (i + 0.5); if (j <= i) { g.beginPath(); for (let q = 0; q < 40; q++) { const d = Math.acos(cl(r, -1, 1)) / 2, w = (q / 40) * TAU; g.lineTo(cx + a * cos(w + d), cy - a * cos(w - d)); } g.closePath(); g.fillStyle = s.a(col, 0.15 + 0.7 * abs(r)); g.fill(); g.strokeStyle = col; g.lineWidth = 0.8; g.stroke(); } else T(g, s, s.st.C[i][j].toFixed(1).replace("0.", "."), cx, cy, { a: k, col }); } }); },
}, {
  name: "Andrews curves of the iris", group: G6, note: "Every flower becomes one Fourier curve; flowers that are alike give curves that stay close.",
  src: "https://en.wikipedia.org/wiki/Andrews_plot",
  init(s) { const n = 72, m = rng(4, (j) => avg(IRIS.map((r) => r[j]))), d = rng(4, (j) => sdev(IRIS.map((r) => r[j]))); s.st.c = IRIS.map((r) => { const z = r.map((v, j) => (v - m[j]) / d[j]); return rng(n, (i) => { const x = -PI + (TAU * i) / (n - 1); return z[2] / sqrt(2) + z[3] * sin(x) + z[0] * cos(x) + z[1] * sin(2 * x); }); }); },
  draw(g, t, s) { const u = t % 9, p = mk(s, 0, 71, -4.6, 4.6, { l: 1.2, r: 1.2 }), e = 0.06 + 0.94 * sg(u, 0, 5); L(g, p.l, p.Y(0), p.r, p.Y(0), s.c.line); for (let i = 0; i < 150; i += 2) S(g, cut(s.st.c[i].map((v, j) => [p.X(j), p.Y(v)]), e), s.a(s.p[floor(i / 50)], 0.4), 1); [["−π", 0], ["0", 35.5], ["π", 71]].forEach(([a, x]) => T(g, s, a, p.X(x), p.b + p.f)); },
}, {
  name: "Grand tour of four dimensions", group: G6, note: "The iris cloud turns in 4D and we see its moving shadow; the small arrows are the four original axes.",
  init(s) { s.st.d = IRIS.map((r) => rng(4, (j) => (r[j] - avg(IRIS.map((q) => q[j]))) / sdev(IRIS.map((q) => q[j])))); },
  draw(g, t, s) { const f = fs(s), z = min(s.w, s.h) * 0.142, a = [t * 0.23, t * 0.17 + 1, t * 0.29 + 2, t * 0.13], rt = (v) => { const q = [...v]; const r = (i, j, w) => { const c = cos(w), d = sin(w), x = q[i], y = q[j]; q[i] = c * x - d * y; q[j] = d * x + c * y; }; r(0, 2, a[0]); r(1, 3, a[1]); r(0, 3, a[2]); r(1, 2, a[3]); return q; }; s.st.d.forEach((v, i) => { const q = rt(v); D(g, s.w / 2 + q[0] * z, s.h / 2 + q[1] * z, 2.3, s.a(s.p[floor(i / 50)], 0.8)); }); const ox = f * 4.2, oy = s.h - f * 4; rng(4, (j) => { const q = rt(rng(4, (i) => (i === j ? 1 : 0))), x = ox + q[0] * f * 2.4, y = oy + q[1] * f * 2.4; L(g, ox, oy, x, y, s.c.muted, 1.2); T(g, s, ["sl", "sw", "pl", "pw"][j], ox + q[0] * f * 3.2, oy + q[1] * f * 3.2, { k: 0.9 }); }); },
}, {
  name: "Star glyphs of cars", group: G6, note: "One small star for each car, six rays for six measures; similar cars get similar shapes.",
  draw(g, t, s) { const u = t % 9, f = fs(s), I = [0, 2, 4, 7, 14, 17, 19, 21, 27, 28, 30, 31], n = 4, W = (s.w - f) / n, H = (s.h - f) / 3, r = min(W * 0.4, H * 0.36), J = [1, 3, 4, 5, 6, 7], lo = J.map((j) => min(...CARS.map((c) => c[j]))), hi = J.map((j) => max(...CARS.map((c) => c[j]))); I.forEach((q, i) => { const c = CARS[q], x = f / 2 + W * ((i % n) + 0.5), y = f / 2 + H * (floor(i / n) + 0.42), k = 0.1 + 0.9 * sg(u, i * 0.15, 1.2 + i * 0.15), col = s.p[[4, 6, 8].indexOf(c[2])], P = J.map((j, a) => { const v = (0.12 + 0.88 * ((c[j] - lo[a]) / (hi[a] - lo[a]))) * r * k, an = (a / 6) * TAU - PI / 2; L(g, x, y, x + cos(an) * r, y + sin(an) * r, s.c.line); return [x + cos(an) * v, y + sin(an) * v]; }); F(g, P, s.a(col, 0.3)); S(g, P, col, 1.4, true); const nm = c[0].replace("Merc", "Mercedes").split(" "); T(g, s, nm[0].slice(0, 9), x, y + r + f * 0.5, { serif: 1, k: 1 }); }); },
}, {
  name: "Chernoff face of a flower", group: G6, note: "Four iris measures drive the face, eyes, brows and mouth; people read faces fast, but not evenly.",
  src: "https://en.wikipedia.org/wiki/Chernoff_face",
  draw(g, t, s) { const c = 2.2, n = 9, i = floor(t / c) % n, k = sg(t % c, 1, 2.1), id = (q) => (q % 3) * 50 + ((q * 17) % 50), A = zI[id(i)], B = zI[id((i + 1) % n)], z = A.map((v, j) => lp(v, B[j], k)), sa = i % 3, col = s.mix(s.p[sa], s.p[(sa + 1) % 3], k), m = min(s.w, s.h) * 0.36, cx = s.w * 0.42, cy = s.h / 2, W = m * (0.62 + 0.36 * z[0]), H = m * (1.08 - 0.12 * z[0]); g.strokeStyle = col; g.lineWidth = 2; g.fillStyle = s.a(col, 0.1); g.beginPath(); g.ellipse(cx, cy, W, H, 0, 0, TAU); g.fill(); g.stroke(); for (const d of [-1, 1]) { const ex = cx + d * W * 0.42, er = m * (0.07 + 0.15 * z[1]); O(g, ex, cy - H * 0.18, er, col, 1.8); D(g, ex, cy - H * 0.18, m * 0.045, col); L(g, ex - m * 0.2, cy - H * 0.18 - er - m * (0.09 + 0.12 * z[2] * (d < 0 ? 0 : 1)), ex + m * 0.2, cy - H * 0.18 - er - m * (0.09 + 0.12 * z[2] * (d < 0 ? 1 : 0)), col, 2); } L(g, cx, cy - H * 0.05, cx, cy + H * 0.2, col, 1.8); g.beginPath(); g.moveTo(cx - W * 0.42, cy + H * 0.5); g.quadraticCurveTo(cx, cy + H * (0.5 + 0.42 * (z[3] - 0.5) * 2), cx + W * 0.42, cy + H * 0.5); g.lineWidth = 2; g.stroke(); const f = fs(s), x = s.w - f * 1.2, bw = f * 5; ["face", "eyes", "brows", "mouth"].forEach((q, j) => { const y = s.h * (0.2 + j * 0.19); T(g, s, q, x, y, { al: "right" }); R(g, x - bw, y + f * 0.8, bw, 3, s.c.line); R(g, x - bw, y + f * 0.8, bw * z[j], 3, col); }); cap(g, s, SPE[k > 0.5 ? (sa + 1) % 3 : sa], 1, col); },
}, {
  name: "One crowded plot splits into panels", group: G6, note: "Small multiples: three groups on top of each other slide apart onto equal axes.",
  draw(g, t, s) { const u = t % 9, k = sg(u, 1.5, 3.3) - sg(u, 6.8, 8.5), f = fs(s), full = mk(s, 0, 1, 0, 1, { l: 1.2, r: 1.2 }), w = (s.w - f * 4) / 3; for (let q = 0; q < 3; q++) { const x = lp(full.l, f + q * (w + f), k), W = lp(full.w, w, k), y = lp(full.t, s.h * 0.22, k), H = lp(full.h, s.h * 0.56, k); g.strokeStyle = s.a(s.c.faint, 0.6); g.lineWidth = 1; g.strokeRect(x, y, W, H); for (let z = 0; z < 3; z++) if (z === q || k > 0.02) for (let i = 0; i < 50; i++) { const v = zI[z * 50 + i]; D(g, x + W * (0.05 + 0.9 * v[0]), y + H * (0.95 - 0.9 * v[1]), z === q ? 2.2 : 1.1, z === q ? s.a(s.p[q], 0.8) : s.a(s.c.faint, 0.35 * k)); } T(g, s, SPE[q], x + W / 2, y - f, { a: k * 2 - 1, col: s.p[q] }); } },
}, {
  name: "Overview brush opens the detail", group: G6, note: "Sunspots since 1700: the window on the small chart decides what the large chart shows. Drag it with the pointer.",
  draw(g, t, s) { const f = fs(s), W = 46, p0 = mk(s, 1700, 1988, 0, 200, { l: 1.2, r: 1.2, t: (s.h * 0.74) / fs(s), b: 1.4 }); let c = 1844 + 110 * sin((t * TAU) / 16); if (s.mx !== null) c = 1700 + ((s.mx - p0.l) / p0.w) * 288; c = cl(c, 1723, 1965); s.st.c = s.st.c === undefined ? c : s.st.c + (c - s.st.c) * 0.15; const a = s.st.c - W / 2, p = mk(s, a, a + W, 0, 200, { l: 2.8, r: 1.2, t: 1.4, b: (s.h * 0.36) / f }); g.save(); ax(g, s, p, rng(6, (i) => ceil(a / 10) * 10 + i * 10).filter((y) => y < a + W - 1 && y > a + 1), [0, 100, 200]); g.beginPath(); g.rect(p.l, 0, p.w, s.h); g.clip(); const q = SUN.map((v, i) => [1700 + i, v]).filter((v) => v[0] > a - 2 && v[0] < a + W + 2).map((v) => [p.X(v[0]), p.Y(v[1])]); F(g, [...q, [q[q.length - 1][0], p.b], [q[0][0], p.b]], s.a(s.p[1], 0.15)); S(g, q, s.p[1], 1.8); q.forEach((v) => D(g, v[0], v[1], 1.8, s.p[1])); g.restore(); S(g, SUN.map((v, i) => [p0.X(1700 + i), p0.Y(v)]), s.c.muted, 1); const x0 = p0.X(a), x1 = p0.X(a + W); R(g, x0, p0.t - 3, x1 - x0, p0.b - p0.t + 6, s.a(s.c.accent, 0.13)); g.strokeStyle = s.c.accent; g.lineWidth = 1.3; g.strokeRect(x0, p0.t - 3, x1 - x0, p0.b - p0.t + 6); S(g, [[p.l, p.b + f * 1.9], [x0, p0.t - 3]], s.a(s.c.accent, 0.35), 1); S(g, [[p.r, p.b + f * 1.9], [x1, p0.t - 3]], s.a(s.c.accent, 0.35), 1); },
}, {
  name: "Table lens stretches rows", group: G6, note: "A long table drawn as thin bars; the rows near the focus open up and show their text. Move the pointer over it.",
  draw(g, t, s) { const f = fs(s), n = 32, c = [...CARS].sort((a, b) => b[1] - a[1]), fo = s.my !== null ? (s.my / s.h) * n : 16 + 14 * sin((t * TAU) / 14), wt = c.map((_, i) => 1 + 7 * exp(-(((i + 0.5 - fo) / 1.9) ** 2))), T0 = sum(wt), H = s.h - f * 2.6; let y = f * 2; const x = [f * 10.6, f * 10.6 + (s.w - f * 11.6) / 3, f * 10.6 + ((s.w - f * 11.6) * 2) / 3], W = (s.w - f * 11.6) / 3 - f * 0.6; ["mpg", "hp", "weight"].forEach((q, i) => T(g, s, q, x[i], f * 1, { al: "left" })); c.forEach((r, i) => { const h = (wt[i] / T0) * H; [[r[1] / 34, 0], [r[4] / 335, 1], [r[6] / 5.5, 2]].forEach(([v, j]) => R(g, x[j], y + 0.5, W * v, max(1, h - 1), s.a(s.p[j], h > f ? 0.8 : 0.5))); if (h > f * 1.02) T(g, s, r[0].slice(0, 19), f * 10.2, y + h / 2, { al: "right", serif: 1, k: 1, col: s.c.ink, a: (h - f) / 3 }); y += h; }); },
});
const G7 = "Uncertainty";
const boot = (v, r) => rng(v.length, () => v[floor(r() * v.length)]);
const phase = (t, c, n) => [floor(t / c) % n, t % c];

items.push({
  name: "Hypothetical outcome plot", group: G7, note: "Instead of error bars, one possible outcome after another: how often is B above A? Here 76 percent of the time.",
  src: "https://idl.uw.edu/papers/hops",
  init(s) { s.st.v = rng(60, () => [5 + gauss(s.rnd) * 0.9, 5.9 + gauss(s.rnd) * 0.9]); },
  draw(g, t, s) { const c = 0.55, n = floor(t / c) % 60, p = mk(s, 0, 2, 2, 9, { l: 2.4, r: 1.4 }), v = s.st.v; ax(g, s, p, null, [2, 4, 6, 8]); let w = 0; for (let i = 0; i <= n; i++) if (v[i][1] > v[i][0]) w++; [0, 1].forEach((j) => { for (let q = 0; q < 14; q++) { const i = n - q; if (i >= 0) L(g, p.X(j + 0.2), p.Y(v[i][j]), p.X(j + 0.8), p.Y(v[i][j]), s.a(s.p[j], q ? 0.28 * (1 - q / 14) : 1), q ? 1.5 : 3.5); } T(g, s, "AB"[j], p.X(j + 0.5), p.b + p.f, { col: s.p[j], b: 1 }); }); capR(g, s, `B above A: ${w} of ${n + 1}`); cap(g, s, "draw " + (n + 1)); },
}, {
  name: "Fan chart opens over time", group: G7, note: "Random walks run forward; the bands hold 50, 80 and 95 percent of them and widen with the square root of time.",
  init(s) { s.st.w = rng(36, () => { let x = 0; return rng(61, (i) => (i ? (x += gauss(s.rnd) * 0.4) : 0)); }); let y = -2; s.st.h = rng(31, (i) => { if (i) y += gauss(s.rnd) * 0.4; return y; }); const e = s.st.h[30]; s.st.h = s.st.h.map((v) => v - e); },
  draw(g, t, s) { const u = t % 10, p = mk(s, -30, 60, -8, 8, { l: 1.2, r: 1.2 }), k = 0.02 + 0.98 * sg(u, 0.6, 5), n = 60 * k; for (const [z, a] of [[1.96, 0.12], [1.282, 0.16], [0.674, 0.22]]) { const q = rng(41, (i) => (i / 40) * n); F(g, [...q.map((x) => [p.X(x), p.Y(z * 0.4 * sqrt(x))]), ...q.reverse().map((x) => [p.X(x), p.Y(-z * 0.4 * sqrt(x))])], s.a(s.p[1], a)); } s.st.w.forEach((w, i) => { if (i < 14) S(g, cut(w.map((v, x) => [p.X(x), p.Y(v)]), k), s.a(s.p[1], 0.3), 0.8); }); S(g, s.st.h.map((v, i) => [p.X(i - 30), p.Y(v)]), s.c.ink, 1.8); D(g, p.X(0), p.Y(0), 3, s.c.ink); L(g, p.X(0), p.t, p.X(0), p.b, s.c.line, 1, [3, 3]); L(g, p.l, p.b, p.r, p.b, s.c.faint); T(g, s, "known", p.X(-15), p.b + p.f); T(g, s, "forecast", p.X(30), p.b + p.f, { col: s.p[1] }); },
}, {
  name: "Hard error bar melts into a gradient", group: G7, note: "A 95 percent interval ends at a sharp line; a gradient fades with probability and has no false edge.",
  draw(g, t, s) { const u = t % 8, k = sg(u, 1.4, 3) - sg(u, 6, 7.6), p = mk(s, 0, 4, 0, 10, { l: 1.6 }), V = [[3.2, 0.9], [5.4, 0.5], [4.6, 1.3], [7, 0.8]]; ax(g, s, p, null, [0, 5, 10]); V.forEach(([m, d], i) => { const x = p.X(i + 0.5), w = p.w / 4 * 0.3; for (let q = -32; q <= 32; q++) { const z = q / 10, a = exp(-z * z / 2) * 0.85, b = abs(z) <= 1.96 ? 0.28 : 0; R(g, x - w, p.Y(m + z * d) - 0.5, 2 * w, abs(p.Y(d * 0.1) - p.Y(0)) + 0.4, s.a(s.c.accent, lp(b, a, k))); } g.globalAlpha = 1 - k; for (const z of [-1.96, 1.96]) L(g, x - w, p.Y(m + z * d), x + w, p.Y(m + z * d), s.c.accent, 1.6); g.globalAlpha = 1; L(g, x - w, p.Y(m), x + w, p.Y(m), s.c.ink, 2); T(g, s, "ABCD"[i], x, p.b + p.f); }); cap(g, s, k > 0.5 ? "gradient interval" : "95 percent interval"); },
}, {
  name: "Error bars with four meanings", group: G7, note: "The same 20 points with standard deviation, standard error, 95 percent interval and range: always say which one.",
  init(s) { s.st.v = rng(20, () => 5 + gauss(s.rnd) * 1.5); s.st.j = rng(20, () => s.rnd() - 0.5); },
  draw(g, t, s) { const [i, u] = phase(t, 2.6, 4), v = s.st.v, m = avg(v), d = sdev(v), se = d / sqrt(20), a = asc(v), E = [[m - d, m + d, "standard deviation"], [m - se, m + se, "standard error"], [m - 2.093 * se, m + 2.093 * se, "95% interval of the mean"], [a[0], a[19], "range"]], k = sg(u, 0, 0.8), A = E[(i + 3) % 4], B = E[i], lo = lp(A[0], B[0], k), hi = lp(A[1], B[1], k), p = mk(s, 0, 1, 0.8, 9.5, { l: 2.2 }); ax(g, s, p, null, [2, 4, 6, 8]); v.forEach((x, j) => D(g, p.X(0.3 + s.st.j[j] * 0.22), p.Y(x), 3, s.a(s.c.muted, 0.5))); const x = p.X(0.68), w = p.f * 0.9; L(g, x, p.Y(lo), x, p.Y(hi), s.c.accent, 2.4); L(g, x - w, p.Y(lo), x + w, p.Y(lo), s.c.accent, 2.4); L(g, x - w, p.Y(hi), x + w, p.Y(hi), s.c.accent, 2.4); D(g, x, p.Y(m), 5, s.c.accent); cap(g, s, B[2]); T(g, s, "± " + ((hi - lo) / 2).toFixed(2), x + w * 1.5, p.Y(m), { al: "left", col: s.c.ink }); },
}, {
  name: "Confidence band woven from resamples", group: G7, note: "Every bootstrap sample gives its own regression line; together the lines draw the band, narrow in the middle.",
  init(s) { const v = rng(24, () => { const x = s.rnd() * 10; return [x, 2 + 0.5 * x + gauss(s.rnd) * 1.5]; }); s.st.v = v; s.st.l = rng(160, () => fit(boot(v, s.rnd))); s.st.f = fit(v); },
  draw(g, t, s) { const u = t % 10, p = mk(s, 0, 10, 0, 10, { l: 2 }), n = 1 + floor(160 * cl(u / 6.5)); ax(g, s, p, [0, 5, 10], [0, 5, 10]); s.st.l.slice(0, n).forEach((l, i) => L(g, p.X(0), p.Y(l.b), p.X(10), p.Y(l.b + 10 * l.m), s.a(s.p[1], i === n - 1 && u < 6.5 ? 0.9 : 0.1), i === n - 1 && u < 6.5 ? 1.6 : 1)); s.st.v.forEach((q) => D(g, p.X(q[0]), p.Y(q[1]), 2.8, s.c.accent)); const e = sg(u, 6.6, 7.4); if (e) L(g, p.X(0), p.Y(s.st.f.b), p.X(10 * e), p.Y(s.st.f.b + 10 * e * s.st.f.m), s.c.ink, 2); cap(g, s, min(n, 160) + (n > 1 ? " resamples" : " resample")); },
}, {
  name: "Hundred confidence intervals", group: G7, note: "100 samples of 20 give 100 intervals at the 95 percent level; the red ones miss the true mean.",
  init(s) { s.st.v = rng(100, () => { const v = rng(20, () => gauss(s.rnd)), m = avg(v), e = (2.093 * sdev(v)) / sqrt(20); return [m - e, m, m + e]; }); },
  draw(g, t, s) { const u = t % 11, p = mk(s, 0, 100, -1.4, 1.4, { l: 1, r: 1, b: 1 }), n = floor(100 * cl(0.03 + u / 7.5)), w = p.w / 100; L(g, p.l, p.Y(0), p.r, p.Y(0), s.c.ink, 1); let bad = 0; s.st.v.slice(0, n).forEach(([a, m, b], i) => { const x = p.X(i + 0.5), q = a > 0 || b < 0; if (q) bad++; const k = cl((n - i) / 4); L(g, x, p.Y(lp(m, a, k)), x, p.Y(lp(m, b, k)), q ? s.p[1] : s.a(s.c.accent, 0.6), max(1, w * (q ? 0.7 : 0.5))); }); cap(g, s, n + " intervals"); capR(g, s, bad + " miss", 1, s.p[1]); },
}, {
  name: "Quantile dots for a bus", group: G7, note: "Twenty equally likely dots replace a density curve: count the dots before the time you arrive. A log-normal forecast.",
  src: "https://idl.uw.edu/papers/when-ish-is-my-bus",
  init(s) { s.st.q = rng(20, (i) => exp(2.3 + 0.32 * nq((i + 0.5) / 20))); },
  draw(g, t, s) { const u = t % 11, p = mk(s, 3, 21, 0, 1, { l: 1.2, r: 1.2 }), bw = 1.5, r = min(p.w / 18 * bw / 2, p.h / 12.5), c = {}; ax(g, s, p, [5, 10, 15, 20], null, { fx: (v) => v + " min" }); const k = sg(u, 1.2, 2.8), x0 = u < 3.4 ? 3 : lp(4, 15, 0.5 - 0.5 * cos(((u - 3.4) / 7.6) * TAU)); const de = rng(80, (i) => { const x = 3 + (18 * i) / 79, z = (log(x) - 2.3) / 0.32; return [p.X(x), p.b - (exp(-z * z / 2) / (x * 0.32 * 2.5066)) * p.h * 6.2]; }); F(g, [...de, [p.r, p.b], [p.l, p.b]], s.a(s.c.accent, 0.1 + 0.12 * (1 - k))); S(g, de, s.a(s.c.accent, 1 - 0.6 * k), 1.5); let early = 0; s.st.q.forEach((v) => { const b = floor((v - 3) / bw), n = (c[b] = (c[b] || 0) + 1), X = p.X(3 + (b + 0.5) * bw), gone = u > 3.4 && v < x0; if (gone) early++; D(g, X, lp(p.b - r, p.b - r * (2 * n - 1), k), r * 0.92 * k, gone ? s.p[1] : s.a(s.c.accent, 0.85)); }); if (u > 3.4) { L(g, p.X(x0), p.t, p.X(x0), p.b, s.c.ink, 1.2); capR(g, s, early + " of 20 are gone"); } cap(g, s, "bus arrival"); },
}, {
  name: "Forest plot pools the studies", group: G7, note: "Each square is a study, its size the weight; the diamond is the inverse-variance average. Made-up studies, computed pooling.",
  init(s) { s.st.v = [[0.35, 0.3], [0.1, 0.18], [0.62, 0.35], [0.28, 0.12], [-0.12, 0.28], [0.4, 0.2], [0.22, 0.1]]; },
  draw(g, t, s) { const u = t % 9, v = s.st.v, p = mk(s, -0.9, 1.5, 0, 1, { l: 3.4, r: 1.4, t: 1 }), h = p.h / 8.4; let W = 0, A = 0; ax(g, s, p, [-0.5, 0, 0.5, 1]); L(g, p.X(0), p.t, p.X(0), p.b, s.c.faint); v.forEach(([m, e], i) => { const k = sg(u, i * 0.6, 0.7 + i * 0.6), y = p.t + h * (i + 0.6), w = 1 / (e * e); T(g, s, "S" + (i + 1), p.l - p.f, y, { al: "right", a: 0.3 + k }); if (k <= 0) return; L(g, p.X(m - 1.96 * e * k), y, p.X(m + 1.96 * e * k), y, s.c.accent, 1.4); const z = sqrt(w) * h * 0.075 * k; R(g, p.X(m) - z / 2, y - z / 2, z, z, s.c.accent); W += w * k; A += w * k * m; }); if (W) { const m = A / W, e = 1.96 / sqrt(W), y = p.t + h * 7.8; F(g, [[p.X(m - e), y], [p.X(m), y - h * 0.32], [p.X(m + e), y], [p.X(m), y + h * 0.32]], s.p[1]); L(g, p.X(m), p.t, p.X(m), p.b, s.a(s.p[1], 0.6), 1, [2, 3]); T(g, s, m.toFixed(2), p.X(m + e) + p.f * 0.5, y, { al: "left", col: s.p[1] }); } T(g, s, "all", p.l - p.f, p.t + h * 7.8, { al: "right", col: s.p[1] }); },
}, {
  name: "Belief curve updates with coin flips", group: G7, note: "Start from a flat prior, flip a coin that lands heads 70 percent of the time, and watch the beta posterior narrow.",
  init(s) { s.st.f = rng(120, () => (s.rnd() < 0.7 ? 1 : 0)); },
  draw(g, t, s) { const u = t % 12, z = 120 * cl(u / 10) ** 1.8, n = floor(z), h = sum(s.st.f.slice(0, n)), e = n < 120 ? z - n : 0, a = 1 + h + e * (s.st.f[n] || 0), b = 1 + n - h + e * (1 - (s.st.f[n] || 0)), p = mk(s, 0, 1, 0, 1.12, { l: 1.4, b: 3.4 }), xs = rng(101, (i) => cl(i / 100, 0.001, 0.999)), l = xs.map((x) => (a - 1) * log(x) + (b - 1) * log(1 - x)), m = max(...l), y = l.map((v) => exp(v - m)), pk = lp(0.35, 1, 1 - exp(-n / 8)); ax(g, s, p, [0, 0.5, 1]); const q = y.map((v, i) => [p.X(xs[i]), p.Y(v * pk)]); F(g, [...q, [p.r, p.b], [p.l, p.b]], s.a(s.c.accent, 0.15)); S(g, q, s.c.accent, 2); L(g, p.X(0.7), p.t, p.X(0.7), p.b, s.p[1], 1.2, [3, 3]); for (let i = max(0, n - 40); i < n; i++) { const x = p.r - (n - i) * (p.w / 40) + p.w / 80; (s.st.f[i] ? D : O)(g, x, s.h - p.f * 0.8, p.w / 40 * 0.32, s.c.muted); } cap(g, s, `${h} heads in ${n} flips`); },
}, {
  name: "Funnel plot loses its corner", group: G7, note: "Effect against precision of 120 simulated studies: when small studies without a clear result are not published, the average moves.",
  init(s) { s.st.v = rng(120, (i) => { const e = 0.06 + 0.42 * s.rnd() ** 0.8; const m = 0.2 + gauss(s.rnd) * e; return [m, e, m / e < 1.3 && e > 0.16 && s.rnd() < 0.85]; }); },
  draw(g, t, s) { const u = t % 9, k = sg(u, 3, 5) - sg(u, 8.2, 8.9), p = mk(s, -1.1, 1.5, 0.5, 0, { l: 1.4 }), a = 0.2 + 0.8 * sg(u, 0, 1.6); ax(g, s, p, [-1, 0, 1]); S(g, [[p.X(0.2 - 1.96 * 0.5), p.Y(0.5)], [p.X(0.2), p.Y(0)], [p.X(0.2 + 1.96 * 0.5), p.Y(0.5)]], s.c.faint, 1); let W = 0, A = 0; s.st.v.forEach(([m, e, h], i) => { const al = h ? 1 - k : 1, w = al / (e * e + 0.02); W += w; A += w * m; if (i / 120 < a && al > 0.01) D(g, p.X(m), p.Y(e) + (h ? k * p.f : 0), 2.4, s.a(h && u > 2.4 ? s.p[1] : s.c.accent, 0.75 * al)); }); L(g, p.X(0.2), p.t, p.X(0.2), p.b, s.c.faint, 1, [2, 3]); L(g, p.X(A / W), p.t, p.X(A / W), p.b, s.c.ink, 1.6); cap(g, s, k > 0.5 ? "only what was published" : "all studies"); capR(g, s, "mean " + (A / W).toFixed(2)); },
}, {
  name: "Ensemble tracks inside a cone", group: G7, note: "A forecast cone looks like a growing storm; single tracks show that it means uncertainty of the path. Simulated tracks.",
  init(s) { s.st.v = rng(40, () => { let a = -0.35, x = 0, y = 0; const b = gauss(s.rnd) * 0.006; return rng(50, () => { a += b - 0.004 + gauss(s.rnd) * 0.024; x += cos(a); y += sin(a); return [x, y]; }); }); s.st.m = rng(50, (i) => [avg(s.st.v.map((q) => q[i][0])), avg(s.st.v.map((q) => q[i][1]))]); s.st.r = rng(50, (i) => qt(asc(s.st.v.map((q) => hypot(q[i][0] - s.st.m[i][0], q[i][1] - s.st.m[i][1]))), 0.67)); },
  draw(g, t, s) { const u = t % 10, k = sg(u, 1.2, 3), sc = min(s.w / 56, s.h / 44), P = (q) => [s.w * 0.08 + q[0] * sc, s.h * 0.86 + q[1] * sc], { m, r, v } = s.st; g.fillStyle = s.a(s.p[3], 0.14 * (1 - 0.4 * k)); const N = rng(50, (i) => { const a = m[max(0, i - 2)], b = m[min(49, i + 2)], d = atan2(b[1] - a[1], b[0] - a[0]); return [[m[i][0] - sin(d) * r[i], m[i][1] + cos(d) * r[i]], [m[i][0] + sin(d) * r[i], m[i][1] - cos(d) * r[i]]]; }); F(g, [...N.map((q) => P(q[0])), ...N.map((q) => P(q[1])).reverse()], s.a(s.p[3], lp(0.28, 0.12, k))); v.forEach((q, i) => S(g, cut(q.map(P), k), s.a(s.p[1], 0.4 * k), 1)); g.globalAlpha = 1 - 0.7 * k; S(g, m.map(P), s.c.ink, 1.8); g.globalAlpha = 1; const z = ((u * 9) % 50) | 0; if (k > 0.9) v.forEach((q) => D(g, ...P(q[z]), 2, s.p[1])); D(g, ...P([0, 0]), 4, s.c.ink); cap(g, s, k > 0.5 ? "40 possible tracks" : "cone with two thirds of the tracks"); },
});

const G8 = "Statistics in motion";
const BERK = [["A", 825, 512, 108, 89], ["B", 560, 353, 25, 17], ["C", 325, 120, 593, 202], ["D", 417, 138, 375, 131], ["E", 191, 53, 393, 94], ["F", 373, 22, 341, 24]];

items.push({
  name: "Least squares as real squares", group: G8, note: "Each error is drawn as a square; the line turns until the total area is as small as possible.",
  init(s) { s.st.v = rng(9, (i) => [0.8 + i * 1.05, 2 + 0.55 * i + gauss(s.rnd) * 1.3]); s.st.f = fit(s.st.v); },
  draw(g, t, s) { const { v, f } = s.st, u = t % 10, d = 0.62 * cos(u * 1.15) * (1 - sg(u, 2, 7.4)), m = f.m + d, b = f.my - m * f.mx, p = mk(s, 0, 10, 0, 9, { l: 1.2, r: 1.2 }), k = p.h / 9; L(g, p.l, p.b, p.r, p.b, s.c.faint); let S0 = 0; g.save(); g.beginPath(); g.rect(0, p.t - p.f, s.w, p.h + p.f); g.clip(); v.forEach(([x, y]) => { const e = y - (m * x + b), z = abs(e) * k, X = p.X(x), Y = p.Y(max(y, m * x + b)); S0 += e * e; R(g, e * m > 0 ? X - z : X, Y, z, z, s.a(s.p[1], 0.2)); g.strokeStyle = s.a(s.p[1], 0.7); g.lineWidth = 1; g.strokeRect(e * m > 0 ? X - z : X, Y, z, z); }); L(g, p.X(0), p.Y(b), p.X(10), p.Y(b + 10 * m), s.c.accent, 2.2); v.forEach(([x, y]) => D(g, p.X(x), p.Y(y), 3.2, s.c.ink)); g.restore(); cap(g, s, "total area " + S0.toFixed(1)); },
}, {
  name: "Bootstrap resampling of a mean", group: G8, note: "Draw from the sample with replacement, take the mean, repeat: the spread of the means estimates the error.",
  init(s) { const v = rng(14, () => 2 + 6 * s.rnd() ** 1.4); s.st.v = v; s.st.b = rng(420, () => { const i = rng(14, () => floor(s.rnd() * 14)); return [i, avg(i.map((q) => v[q]))]; }); },
  draw(g, t, s) { const u = t % 12, n = 1 + floor(420 * cl(u / 10.5) ** 2.6), { v, b } = s.st, p = mk(s, 1.5, 10, 0, 1, { l: 1.2 }), [id] = b[n - 1], c = {}; ax(g, s, p, [2, 4, 6, 8]); const y1 = p.t + p.h * 0.12, y2 = p.t + p.h * 0.34, k = n < 30 ? 1 : 0.4; v.forEach((x) => D(g, p.X(x), y1, 3.4, s.a(s.c.accent, 0.8))); id.forEach((i) => { const q = (c[i] = (c[i] || 0) + 1); g.globalAlpha = k * 0.5; L(g, p.X(v[i]), y1, p.X(v[i]), y2 - (q - 1) * 5, s.p[2], 1); g.globalAlpha = 1; D(g, p.X(v[i]), y2 - (q - 1) * 5, 3, s.p[2]); }); const h = {}, bw = 0.2; b.slice(0, n).forEach(([, m]) => { const j = floor(m / bw); h[j] = (h[j] || 0) + 1; }); const H = max(8, ...Object.values(h)); for (const j in h) { const w = (p.w / 8.5) * bw; R(g, p.X(j * bw) + 0.5, p.b - (h[j] / H) * p.h * 0.5, w - 1, (h[j] / H) * p.h * 0.5, s.a(s.p[1], 0.75)); } const m = b[n - 1][1]; L(g, p.X(m), y2 + 5, p.X(m), p.b, s.c.ink, 1, [2, 3]); cap(g, s, n + (n > 1 ? " means" : " mean")); T(g, s, "sample", p.r, y1, { al: "right", col: s.c.accent }); T(g, s, "resample", p.r, y2, { al: "right", col: s.p[2] }); },
}, {
  name: "Averages of dice become a bell", group: G8, note: "Exact distribution of the mean of 1, 2, 3, 5, 10 and 30 dice, by repeated convolution: the central limit theorem.",
  init(s) { const o = { 1: Array(6).fill(1 / 6) }; let a = o[1]; for (let n = 2; n <= 30; n++) { const b = Array(a.length + 5).fill(0); a.forEach((v, i) => { for (let j = 0; j < 6; j++) b[i + j] += v / 6; }); a = b; o[n] = b; } s.st.o = o; },
  draw(g, t, s) { const N = [1, 2, 3, 5, 10, 30], [i, u] = phase(t, 2.2, 6), k = sg(u, 0, 0.9), n = N[i], a = s.st.o[n], p = mk(s, 0.4, 6.6, 0, 1, { l: 1.2, r: 1.2 }), M = max(...a); ax(g, s, p, [1, 2, 3, 4, 5, 6]); a.forEach((v, j) => { const w = p.w / 6.2 / n, h = (v / M) * p.h * 0.9 * (0.1 + 0.9 * k); if (h > 0.2) R(g, p.X((n + j) / n) - w / 2 + (n < 10 ? 0.7 : 0.2), p.b - h, max(0.6, w - (n < 10 ? 1.4 : 0.4)), h, s.a(s.c.accent, 0.7)); }); const sd = 1.7078 / sqrt(n); if (n > 1) S(g, rng(90, (j) => { const x = 0.8 + (5.4 * j) / 89; return [p.X(x), p.b - exp(-((x - 3.5) ** 2) / (2 * sd * sd)) * p.h * 0.9]; }), s.a(s.p[1], k), 1.6); cap(g, s, "mean of " + n + (n > 1 ? " dice" : " die")); },
}, {
  name: "Running mean finds its level", group: G8, note: "Law of large numbers: ten runs of coin flips swing wildly at first and then meet at one half (log scale).",
  init(s) { s.st.v = rng(10, () => { let h = 0; const o = []; let nx = 1; for (let i = 1; i <= 10000; i++) { h += s.rnd() < 0.5; if (i >= nx) { o.push([log10(i), h / i]); nx = i * 1.06; } } return o; }); },
  draw(g, t, s) { const u = t % 10, p = mk(s, 0, 4, 0, 1, { l: 2.6 }), k = 0.03 + 0.97 * cl(u / 7.5); ax(g, s, p, [0, 1, 2, 3, 4], [0, 0.5, 1], { fx: (v) => ["1", "10", "100", "1k", "10k"][v] }); const e = rng(60, (i) => (i / 59) * 4); F(g, [...e.map((x) => [p.X(x), p.Y(min(1, 0.5 + 0.98 / sqrt(10 ** x)))]), ...e.reverse().map((x) => [p.X(x), p.Y(max(0, 0.5 - 0.98 / sqrt(10 ** x)))])], s.a(s.c.faint, 0.13)); L(g, p.l, p.Y(0.5), p.r, p.Y(0.5), s.c.ink, 1); s.st.v.forEach((v, i) => S(g, cut(v.map((q) => [p.X(q[0]), p.Y(q[1])]), k), s.a(s.p[i % 6], 0.75), 1.3)); cap(g, s, "share of heads"); },
}, {
  name: "Simpson's paradox at Berkeley", group: G8, note: "Overall men were admitted more often (45 to 30 percent), yet in most departments women were ahead; bubble size is applicants, 1973.",
  src: "https://doi.org/10.1126/science.187.4175.398",
  draw(g, t, s) { const u = t % 11, k = sg(u, 2, 4) - sg(u, 9, 10.7), p = mk(s, -0.6, 5.6, 0, 1, { l: 2.8 }), tm = BERK.reduce((a, r) => [a[0] + r[1], a[1] + r[2]], [0, 0]), tw = BERK.reduce((a, r) => [a[0] + r[3], a[1] + r[4]], [0, 0]); ax(g, s, p, null, [0, 0.5, 1], { fy: (v) => v * 100 + "%" }); const z = p.f * 0.074; BERK.forEach((r, i) => { [[r[1], r[2], 0, tm], [r[3], r[4], 1, tw]].forEach(([n, a, c, T0]) => { const x = p.X(lp(1.5 + c * 2, i + (c ? 0.16 : -0.16), k)), y = p.Y(lp(T0[1] / T0[0], a / n, k)), rr = sqrt(lp(T0[0] / 6, n, k)) * z * lp(sqrt(6) * 0.62, 1, k); D(g, x, y, rr, s.a(s.p[c], lp(0.17, 0.6, k))); }); T(g, s, r[0], p.X(i), p.b + p.f, { a: k }); }); const a0 = 1 - 2 * k; [[tm, "men", 1.5], [tw, "women", 3.5]].forEach(([q, n, x], c) => { T(g, s, round((100 * q[1]) / q[0]) + "%", p.X(x), p.Y(q[1] / q[0]), { a: a0, col: s.c.ink, b: 1 }); T(g, s, n, p.X(x), p.b + p.f, { a: a0, col: s.p[c] }); }); cap(g, s, k > 0.5 ? "by department" : "admitted, all departments"); T(g, s, "men", p.r - p.f * 4, p.f * 1.2, { al: "right", a: k, col: s.p[0] }); T(g, s, "women", p.r, p.f * 1.2, { al: "right", a: k, col: s.p[1] }); },
}, {
  name: "Anscombe's quartet morphs", group: G8, note: "Four real data sets from Anscombe (1973): the mean, the variance, the correlation and the line stay the same.",
  src: "https://doi.org/10.1080/00031305.1973.10478966",
  draw(g, t, s) { const [i, u] = phase(t, 3, 4), k = sg(u, 1.6, 2.9), A = ANS[i], B = ANS[(i + 1) % 4], p = mk(s, 3, 20, 2, 14, { l: 2.2 }); ax(g, s, p, [5, 10, 15, 20], [4, 8, 12]); L(g, p.X(3), p.Y(4.5), p.X(20), p.Y(13), s.p[1], 1.6); A.forEach((q, j) => D(g, p.X(lp(q[0], B[j][0], k)), p.Y(lp(q[1], B[j][1], k)), 4, s.a(s.c.accent, 0.8))); cap(g, s, "set " + ["I", "II", "III", "IV"][k > 0.5 ? (i + 1) % 4 : i]); T(g, s, "y = 3 + 0.5x   r = 0.82", p.r, p.b - p.f * 0.9, { al: "right" }); },
}, {
  name: "Regression to the mean in families", group: G8, note: "Galton's 928 children (1886): the mean child height for each parent height lies between the equal line and the flat mean.",
  draw(g, t, s) { const u = t % 10, p = mk(s, 63, 74, 61, 75, { l: 2.6 }), k = sg(u, 1.6, 3.4), M = 68.09; ax(g, s, p, [64, 68, 72], [62, 66, 70, 74]); const by = {}; GAL.forEach(([a, b, n], i) => { D(g, p.X(a), p.Y(b), sqrt(n) * p.f * 0.125 * (0.2 + 0.8 * sg(u, (a - 64) * 0.1, 0.8 + (a - 64) * 0.1)), s.a(s.c.accent, 0.32)); (by[a] ??= [0, 0])[0] += n * b; by[a][1] += n; }); L(g, p.X(63), p.Y(63), p.X(74), p.Y(74), s.a(s.c.muted, k), 1, [3, 3]); T(g, s, "child = parent", p.X(73.8), p.Y(74.2), { al: "right", a: k, k: 0.92 }); L(g, p.l, p.Y(M), p.r, p.Y(M), s.a(s.c.muted, k * 0.6), 1); const q = Object.keys(by).map(Number).sort((a, b) => a - b), e = sg(u, 3.6, 5.6); q.forEach((a) => { const m = by[a][0] / by[a][1]; D(g, p.X(a), p.Y(lp(a, m, e)), 3.2 * k, s.p[1]); }); const z = sg(u, 5.6, 6.6); if (z) L(g, p.X(68.31), p.Y(M), p.X(lp(68.31, 74, z)), p.Y(M + 0.646 * 5.69 * z), s.p[1], 1.8), L(g, p.X(68.31), p.Y(M), p.X(lp(68.31, 63, z)), p.Y(M - 0.646 * 5.31 * z), s.p[1], 1.8); cap(g, s, "child height by parents, inches"); },
}, {
  name: "Permutation test shuffles labels", group: G8, note: "If the groups did not matter, shuffled labels would give a gap as large as the real one more often. The p-value is counted.",
  init(s) { const v = [...rng(12, () => 5.7 + gauss(s.rnd)), ...rng(12, () => 4.6 + gauss(s.rnd))]; const d = (l) => { let a = 0, b = 0; l.forEach((q, i) => (q ? (a += v[i]) : (b += v[i]))); return a / 12 - b / 12; }; const l0 = rng(24, (i) => i < 12); s.st = { v, l0, d0: d(l0), p: rng(1200, () => { const l = [...l0]; for (let i = 23; i > 0; i--) { const j = floor(s.rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return [l, d(l)]; }) }; },
  draw(g, t, s) { const u = t % 12, { v, l0, d0, p: P } = s.st, n = u < 1.4 ? 0 : max(1, floor(1200 * cl((u - 1.4) / 9) ** 2.8)), l = n ? P[n - 1][0] : l0, f = fs(s), a = mk(s, 1.6, 8.4, 0, 1, { l: 2.4, r: 1.2, t: 2.4, b: (s.h * 0.66) / f }), p = mk(s, -2, 2, 0, 1, { l: 1.2, r: 1.2, t: (s.h * 0.42) / f }); v.forEach((x, i) => D(g, a.X(x), l[i] ? a.t + a.h * 0.2 : a.b, 3.2, s.a(l[i] ? s.p[0] : s.p[1], 0.75))); T(g, s, "A", f, a.t + a.h * 0.2, { col: s.p[0], b: 1 }); T(g, s, "B", f, a.b, { col: s.p[1], b: 1 }); ax(g, s, p, [-1, 0, 1]); const h = {}; let ex = 0; for (let i = 0; i < n; i++) { const j = floor(P[i][1] / 0.125); h[j] = (h[j] || 0) + 1; if (abs(P[i][1]) >= abs(d0)) ex++; } const M = max(6, ...Object.values(h)), w = (p.w / 4) * 0.125; for (const j in h) R(g, p.X(j * 0.125) + 0.5, p.b - (h[j] / M) * p.h * 0.92, w - 1, (h[j] / M) * p.h * 0.92, s.a(s.c.muted, 0.55)); L(g, p.X(d0), p.t, p.X(d0), p.b, s.p[0], 2); T(g, s, "real gap", p.X(d0) , p.t - f * 0.6, { col: s.p[0], al: d0 > 1.2 ? "right" : "center" }); cap(g, s, n ? n + " shuffles" : "real labels"); if (n > 20) capR(g, s, "p = " + (ex / n).toFixed(3)); },
}, {
  name: "One outlier pulls the line", group: G8, note: "Least squares (solid) follows the red point; the Theil-Sen line (dashed), a median of slopes, almost ignores it.",
  init(s) { s.st.v = rng(16, (i) => [0.7 + i * 0.5, 2.2 + 0.42 * i * 0.5 + gauss(s.rnd) * 0.35]); },
  draw(g, t, s) { const p = mk(s, 0, 10, 0, 10, { l: 1.2, r: 1.2 }), a = (t * TAU) / 9; let ox = 9, oy = 5.6 + 3.8 * sin(a); if (s.mx !== null) { ox = cl(((s.mx - p.l) / p.w) * 10, 0, 10); oy = cl(((p.b - s.my) / p.h) * 10, 0, 10); } const v = [...s.st.v, [ox, oy]], f = fit(v), sl = []; for (let i = 0; i < 17; i++) for (let j = 0; j < i; j++) if (abs(v[i][0] - v[j][0]) > 1e-3) sl.push((v[i][1] - v[j][1]) / (v[i][0] - v[j][0])); const m = qt(asc(sl), 0.5), b = qt(asc(v.map((q) => q[1] - m * q[0])), 0.5); L(g, p.l, p.b, p.r, p.b, s.c.faint); L(g, p.X(0), p.Y(b), p.X(10), p.Y(b + 10 * m), s.c.muted, 1.5, [5, 4]); L(g, p.X(0), p.Y(f.b), p.X(10), p.Y(f.b + 10 * f.m), s.c.accent, 2.2); L(g, p.X(ox), p.Y(oy), p.X(ox), p.Y(f.b + f.m * ox), s.a(s.p[1], 0.5), 1, [2, 2]); v.forEach((q, i) => D(g, p.X(q[0]), p.Y(q[1]), i === 16 ? 5 : 3, i === 16 ? s.p[1] : s.a(s.c.ink, 0.7))); cap(g, s, "slope " + f.m.toFixed(2)); capR(g, s, "robust " + m.toFixed(2)); },
}, {
  name: "Correlation from minus one to one", group: G8, note: "The same random points sheared so that their sample correlation is exactly the number shown.",
  init(s) { const x = rng(160, () => gauss(s.rnd)), e = rng(160, () => gauss(s.rnd)), n = (a) => { const m = avg(a), d = sdev(a); return a.map((v) => (v - m) / d); }, X = n(x), r = sum(X.map((v, i) => v * e[i])) / 159; const E = n(e.map((v, i) => v - r * X[i])); s.st = { X, E }; },
  draw(g, t, s) { const r = -cos((t * TAU) / 12), q = sqrt(1 - r * r), z = min(s.w / 7, s.h / 6.6), cy = s.h * 0.53; L(g, s.w / 2, cy - z * 2.8, s.w / 2, cy + z * 2.8, s.c.line); L(g, s.w / 2 - z * 3, cy, s.w / 2 + z * 3, cy, s.c.line); s.st.X.forEach((x, i) => D(g, s.w / 2 + x * z, cy - (r * x + q * s.st.E[i]) * z, 2.3, s.a(r < 0 ? s.p[1] : s.p[0], 0.65))); cap(g, s, "r = " + (r < 0 ? "−" : "") + abs(r).toFixed(2), 1, r < 0 ? s.p[1] : s.p[0]); },
}, {
  name: "Local regression slides its window", group: G8, note: "At each place a small weighted line is fitted to the nearest points; the chain of its centers is the smooth curve.",
  init(s) { const v = rng(70, (i) => { const x = (i + s.rnd()) / 7; return [x, 5 + 2.4 * sin(x * 0.95) + gauss(s.rnd) * 0.8]; }); s.st.v = v; s.st.at = (c) => { const h = 1.7, w = v.map((q) => { const d = abs(q[0] - c) / h; return d < 1 ? (1 - d ** 3) ** 3 : 0; }), W = sum(w), mx = sum(v.map((q, i) => w[i] * q[0])) / W, my = sum(v.map((q, i) => w[i] * q[1])) / W; let a = 0, b = 0; v.forEach((q, i) => { a += w[i] * (q[0] - mx) * (q[1] - my); b += w[i] * (q[0] - mx) ** 2; }); return { w, m: a / b, y: my + (a / b) * (c - mx) }; }; s.st.c = rng(101, (i) => [i / 10, s.st.at(i / 10).y]); },
  draw(g, t, s) { const u = t % 10, c = 10 * ez(cl(0.03 + u / 8.4) * 1), q = s.st.at(c), p = mk(s, 0, 10, 0.5, 9.5, { l: 1.2, r: 1.2 }); R(g, p.X(max(0, c - 1.7)), p.t, p.X(min(10, c + 1.7)) - p.X(max(0, c - 1.7)), p.h, s.a(s.p[2], 0.1)); s.st.v.forEach((v, i) => D(g, p.X(v[0]), p.Y(v[1]), 2 + q.w[i] * 1.6, q.w[i] > 0 ? s.a(s.p[2], 0.35 + 0.65 * q.w[i]) : s.a(s.c.muted, 0.35))); S(g, s.st.c.filter((v) => v[0] <= c).map((v) => [p.X(v[0]), p.Y(v[1])]), s.c.accent, 2.4); L(g, p.X(c - 1.4), p.Y(q.y - 1.4 * q.m), p.X(c + 1.4), p.Y(q.y + 1.4 * q.m), s.p[1], 1.8); D(g, p.X(c), p.Y(q.y), 3.6, s.p[1]); L(g, p.l, p.b, p.r, p.b, s.c.faint); },
}, {
  name: "Heavy tails turn normal", group: G8, note: "Student's t density from 1 degree of freedom to 50, against the normal curve; the strip below magnifies the right tail.",
  init(s) { const lg = (z) => { let x = z, a = 0; while (x < 8) a -= log(x++); return a + (x - 0.5) * log(x) - x + 0.9189385 + 1 / (12 * x); }; s.st.t = (x, n) => exp(lg((n + 1) / 2) - lg(n / 2)) / sqrt(n * PI) * (1 + (x * x) / n) ** (-(n + 1) / 2); },
  draw(g, t, s) { const n = 50 ** (0.5 - 0.5 * cos((t * TAU) / 10)), f = fs(s), p = mk(s, -5, 5, 0, 0.42, { l: 1.2, r: 1.2, b: (s.h * 0.34) / f }), q = mk(s, 2, 8, 0, 0.055, { l: 1.2, r: 1.2, t: (s.h * 0.72) / f, b: 2 }), xs = rng(91, (i) => i / 90); const cr = (p, a, b, fn) => xs.map((x) => [p.X(lp(a, b, x)), p.Y(fn(lp(a, b, x)))]); S(g, cr(p, -5, 5, npdf), s.c.muted, 1.4); const c = cr(p, -5, 5, (x) => s.st.t(x, n)); F(g, [...c, [p.r, p.b], [p.l, p.b]], s.a(s.p[1], 0.1)); S(g, c, s.p[1], 2); L(g, p.l, p.b, p.r, p.b, s.c.faint); F(g, [...cr(q, 2, 8, (x) => s.st.t(x, n)), ...cr(q, 2, 8, npdf).reverse()], s.a(s.p[1], 0.3)); S(g, cr(q, 2, 8, (x) => s.st.t(x, n)), s.p[1], 1.6); S(g, cr(q, 2, 8, npdf), s.c.muted, 1.4); ax(g, s, q, [2, 4, 6, 8]); cap(g, s, "degrees of freedom " + (n < 10 ? n.toFixed(1) : round(n))); },
}, {
  name: "First digits follow Benford", group: G8, note: "Leading digits of the powers of 2: the count is exact and settles on log10(1 + 1/d).",
  init(s) { let c = Array(10).fill(0); s.st.o = rng(1000, (n) => { const d = floor(10 ** (((n + 1) * log10(2)) % 1) + 1e-9); c = [...c]; c[d]++; return [d, c]; }); },
  draw(g, t, s) { const u = t % 11, n = max(1, floor(1000 * cl(u / 8.5) ** 2.4)), [d, c] = s.st.o[n - 1], p = mk(s, 0.4, 9.6, 0, 0.42, { l: 1.4 }), w = p.w / 9.2; L(g, p.l, p.b, p.r, p.b, s.c.faint); for (let i = 1; i < 10; i++) { const y = p.Y(min(0.42, c[i] / n)), z = p.Y(log10(1 + 1 / i)); R(g, p.X(i) - w * 0.36, y, w * 0.72, p.b - y, i === d && u < 8.5 ? s.p[1] : s.a(s.c.accent, 0.75)); L(g, p.X(i) - w * 0.46, z, p.X(i) + w * 0.46, z, s.c.ink, 1.6); T(g, s, i, p.X(i), p.b + p.f, { col: s.c.ink }); } cap(g, s, "2 to the power " + n); },
}, {
  name: "Lorenz curve bends with inequality", group: G8, note: "Poorest to richest share of income for a log-normal population; the shaded area gives the Gini coefficient.",
  draw(g, t, s) { const sg0 = 0.15 + 1.35 * (0.5 - 0.5 * cos((t * TAU) / 10)), f = fs(s), z = min(s.h - f * 3.6, s.w * 0.55), p = { l: f * 1.4, b: s.h - f * 2, w: z, h: z }, P = (x, y) => [p.l + x * z, p.b - y * z], q = rng(61, (i) => i / 60).map((x) => P(x, x <= 0 ? 0 : x >= 1 ? 1 : ncdf(nq(x) - sg0))); F(g, [...q, P(0, 0)], s.a(s.p[1], 0.2)); L(g, ...P(0, 0), ...P(1, 1), s.c.muted, 1.2); S(g, q, s.p[1], 2.2); S(g, [P(0, 0), P(1, 0), P(1, 1), P(0, 1)], s.c.line, 1, true); T(g, s, "people, poor to rich", p.l + z / 2, p.b + f, { k: 0.95 }); const G = 2 * ncdf(sg0 / sqrt(2)) - 1, x0 = p.l + z + f * 1.6, W = s.w - x0 - f; const dec = rng(10, (i) => ncdf(i === 9 ? 9 : nq((i + 1) / 10) - sg0) - (i ? ncdf(nq(i / 10) - sg0) : 0)); dec.forEach((v, i) => R(g, x0 + (W * i) / 10, p.b - v * z * 1.15, W / 10 - 1.5, v * z * 1.15, s.a(s.c.accent, 0.75))); L(g, x0, p.b, x0 + W, p.b, s.c.faint); T(g, s, "income by tenth", x0 + W / 2, p.b + f, { k: 0.95 }); T(g, s, "Gini " + G.toFixed(2), x0, f * 1.3, { al: "left", col: s.p[1], b: 1 }); },
}, {
  name: "Threshold draws the ROC curve", group: G8, note: "A cut slides through two bell curves; the share caught and the share of false alarms draw the curve on the right.",
  draw(g, t, s) { const c = 1.0 + 3.4 * cos((t * TAU) / 10), f = fs(s), z = min(s.h - f * 4.2, s.w * 0.4), p = mk(s, -3.2, 5, 0, 0.44, { l: 1, r: (s.w - (s.w - z - f * 3.4)) / f, t: 2.6 }), dn = (m, a) => rng(50, (i) => { const x = lp(max(a, -3.2), 5, i / 49); return [p.X(x), p.Y(npdf(x, m))]; }); [[0, s.p[1]], [1.8, s.p[0]]].forEach(([m, col]) => { const q = dn(m, c); F(g, [...q, [p.r, p.b], [q[0][0], p.b]], s.a(col, 0.3)); S(g, dn(m, -9), col, 1.8); }); L(g, p.X(c), p.t, p.X(c), p.b + 4, s.c.ink, 1.6); L(g, p.l, p.b, p.r, p.b, s.c.faint); const x0 = s.w - z - f * 1.2, y0 = p.b, P = (a, b) => [x0 + a * z, y0 - b * z], R0 = (x) => P(1 - ncdf(x), 1 - ncdf(x - 1.8)); S(g, [P(0, 0), P(1, 0), P(1, 1), P(0, 1)], s.c.line, 1, true); L(g, ...P(0, 0), ...P(1, 1), s.c.line, 1, [3, 3]); const cu = (a) => rng(60, (i) => R0(lp(5.6, a, i / 59))); S(g, cu(-3.6), s.a(s.c.accent, 0.25), 1.4); S(g, cu(c), s.c.accent, 2.4); D(g, ...R0(c), 4, s.c.ink); T(g, s, "caught " + (100 * (1 - ncdf(c - 1.8))).toFixed(0) + "%", f, f * 1.2, { al: "left", col: s.p[0] }); T(g, s, "false alarms", x0 + z / 2, y0 + f, { k: 0.95 }); },
}, {
  name: "Dance of the p-values", group: G8, note: "The same true effect tested again and again with new samples of 32: the p-value jumps from tiny to large.",
  src: "https://doi.org/10.1111/j.1745-6924.2008.00079.x",
  init(s) { s.st.v = rng(80, () => { const a = rng(32, () => gauss(s.rnd) + 0.5), b = rng(32, () => gauss(s.rnd)), d = avg(a) - avg(b), e = sqrt((sdev(a) ** 2 + sdev(b) ** 2) / 32); return [d, e, 2 * (1 - ncdf(abs(d / e)))]; }); },
  draw(g, t, s) { const n = (t * 2.2) % 80, i0 = floor(n), f = fs(s), x1 = s.w - f * 5, p = mk(s, -0.6, 1.6, 0, 1, { l: 1.2, r: 6, t: 2.6 }), h = p.h / 14; ax(g, s, p, [0, 0.5, 1]); L(g, p.X(0), p.t, p.X(0), p.b, s.c.faint); L(g, p.X(0.5), p.t, p.X(0.5), p.b, s.c.accent, 1, [3, 3]); for (let j = 0; j < 14; j++) { const i = i0 - j; if (i < 0) break; const [d, e, q] = s.st.v[i], y = p.t + (j + min(1, (n - i0) * 3) - 0.5) * h; if (y > p.b) continue; const a = min(1, (13.5 - j) / 3), c = q < 0.05 ? s.c.accent : s.p[1]; L(g, p.X(max(-0.6, d - 1.96 * e)), y, p.X(min(1.6, d + 1.96 * e)), y, s.a(c, a), 1.3); D(g, p.X(d), y, 2.6, s.a(c, a)); T(g, s, q < 0.001 ? "<.001" : q.toFixed(3).slice(1), x1, y, { al: "left", col: c, a, k: 0.95 }); } cap(g, s, "difference, 95%"); T(g, s, "p", x1, f * 1.2, { al: "left", serif: 1, it: 1, k: 1.2, col: s.c.ink }); },
}, {
  name: "Michelson's light speed improves", group: G8, note: "Five series of 20 measurements from 1879, km/s above 299,000; the dashed line is the modern value (792.458).",
  draw(g, t, s) { const u = t % 9, p = mk(s, 0, 5, 600, 1100, { l: 3.6 }); ax(g, s, p, null, [700, 900, 1100]); L(g, p.l, p.Y(792.458), p.r, p.Y(792.458), s.p[1], 1.3, [4, 3]); for (let e = 0; e < 5; e++) { const v = MOR.slice(e * 20, e * 20 + 20), x = p.X(e + 0.5); v.forEach((q, i) => { const k = lin(u, (e * 20 + i) * 0.045, (e * 20 + i) * 0.045 + 0.4); if (k > 0) D(g, x + (((i * 0.618) % 1) - 0.5) * p.w * 0.12, p.Y(q), 2.4 * k, s.a(s.c.accent, 0.5)); }); const k = sg(u, e * 0.9 + 0.9, e * 0.9 + 1.5), m = avg(v); L(g, x - p.w * 0.08 * k, p.Y(m), x + p.w * 0.08 * k, p.Y(m), s.c.ink, 2.4); T(g, s, e + 1, x, p.b + p.f); } cap(g, s, "series, with the mean"); },
});

const G9 = "One chart becomes another";
const seg4 = (a, b, k) => a.map((v, i) => v.map((x, j) => lp(x, b[i][j], k)));

items.push({
  name: "Bars roll up into a pie", group: G9, note: "Four bars bend into wedges of one circle: amounts first, shares after. Hair colors of 592 students.",
  draw(g, t, s) { const u = t % 9, k = sg(u, 1.6, 4) - sg(u, 6.8, 8.7), v = [286, 127, 108, 71], tot = 592, p = mk(s, 0, 4, 0, 300, { l: 1.2, t: 1.4 }), Rr = min(s.w, s.h) * 0.4; let c = -PI / 2; g.globalAlpha = 1 - k; L(g, p.l, p.b, p.r, p.b, s.c.faint); g.globalAlpha = 1; v.forEach((q, i) => { const x0 = p.X(i + 0.16), x1 = p.X(i + 0.84), y0 = p.b, y1 = p.Y(q), a = c, b = c + (q / tot) * TAU; c = b; const n = 24, A = [], B = []; for (let j = 0; j <= n; j++) { const z = j / n; A.push([lp(x0, x1, z), y1]); B.push([s.w / 2 + Rr * cos(lp(a, b, z)), s.h / 2 + Rr * sin(lp(a, b, z))]); } A.push([x1, y0], [(x0 + x1) / 2, y0], [x0, y0]); B.push([s.w / 2, s.h / 2], [s.w / 2, s.h / 2], [s.w / 2, s.h / 2]); const P = seg4(A, B, k); F(g, P, s.p[i]); S(g, P, s.c.panel, 1.4, true); const m = (a + b) / 2; T(g, s, ["brown", "blond", "black", "red"][i], lp(p.X(i + 0.5), s.w / 2 + cos(m) * Rr * 0.66, k), lp(p.b + p.f, s.h / 2 + sin(m) * Rr * 0.66, k), { col: s.mix(s.c.muted, s.c.panel, k), k: 0.95 }); }); },
}, {
  name: "Dots of a scatter stack into bars", group: G9, note: "Every car keeps its dot: first placed by weight and fuel use, then counted by cylinders (32 cars, 1974).",
  draw(g, t, s) { const u = t % 9, p = mk(s, 1.2, 5.8, 8, 36, { l: 2.4 }), c = {}, f = fs(s), K = sg(u, 2, 4) - sg(u, 7, 8.6), z = min(p.h / 7.6, p.w / 12); ax(g, s, p, null, null); CARS.forEach((r, i) => { const q = [4, 6, 8].indexOf(r[2]), n = (c[q] = (c[q] || 0) + 1) - 1, k = sg(u, 1.6 + i * 0.04, 3 + i * 0.04) - sg(u, 6.8 + i * 0.03, 8 + i * 0.03), X = p.l + p.w * (0.2 + q * 0.3) + ((n % 2) - 0.5) * z, Y = p.b - (floor(n / 2) + 0.5) * z, x = lp(p.X(r[6]), X, k), y = lp(p.Y(r[1]), Y, k) - sin(k * PI) * f * 2; D(g, x, y, lp(3.2, z * 0.44, k), s.a(s.p[q], 0.8)); }); [11, 7, 14].forEach((n, q) => { T(g, s, [4, 6, 8][q] + " cyl", p.l + p.w * (0.2 + q * 0.3), p.b + f, { a: K * 2 - 1, col: s.p[q] }); T(g, s, n, p.l + p.w * (0.2 + q * 0.3), p.b - (ceil(n / 2) + 0.6) * z, { a: K * 2 - 1, col: s.c.ink }); }); T(g, s, "weight", p.r, p.b + f, { al: "right", a: 1 - 2 * K }); cap(g, s, K > 0.5 ? "number of cars" : "miles per gallon"); },
}, {
  name: "Bars bend into rings", group: G9, note: "Horizontal bars curl around a center; note how the outer ring looks longer for the same value. Death rates by age.",
  draw(g, t, s) { const u = t % 9, k = sg(u, 1.6, 4) - sg(u, 6.8, 8.7), f = fs(s), n = 5, x0 = f * 4.6, W = s.w - x0 - f * 2, h = (s.h - f * 2.4) / n, Rr = min(s.w, s.h) / 2 - f * 0.8, cx = s.w / 2, cy = s.h / 2; VAD.forEach(([a, v], i) => { const L0 = (v / 72) * W, r = Rr * (1 - i * 0.165), y = f * 1.2 + h * (i + 0.5), sp = max(1e-4, (v / 72) * 1.5 * PI * k), th = lp(h * 0.62, Rr * 0.125, k), len = lp(L0, (v / 72) * 1.5 * PI * r, k), rad = len / sp, o = [], q = []; const ox = lp(x0, cx, k), oy = lp(y, cy - r, k); for (let j = 0; j <= 50; j++) { const w = (j / 50) * sp, X = ox + rad * sin(w), Y = oy + rad * (1 - cos(w)), nx = sin(w), ny = -cos(w); o.push([X + (nx * th) / 2, Y + (ny * th) / 2]); q.push([X - (nx * th) / 2, Y - (ny * th) / 2]); } F(g, [...o, ...q.reverse()], s.mix(s.p[2], s.p[1], i / 4)); T(g, s, a, lp(x0 - f * 0.6, cx - f * 0.6, k), oy, { al: "right", k: 0.95 }); }); },
}, {
  name: "Stacked bars regroup as a treemap", group: G9, note: "Each block keeps its area while the four bars fold into one rectangle. Eye color within hair color.",
  init(s) { const f = fs(s), tot = 592, p = mk(s, 0, 4, 0, 300, { l: 1.2, r: 1.2, t: 1.2, b: 2 }), A = [], bw = p.w / 4; HE.forEach((r, i) => { let y = p.b; r.forEach((v, j) => { const h = (v / 300) * p.h; y -= h; A.push([p.l + bw * (i + 0.14), y, bw * 0.72, h, i, j, v]); }); }); const area = (bw * 0.72 * p.h) / 300 * tot, k = min(1.9, ((s.w - 2 * f) * (s.h - 2 * f)) / area), as = (s.w - 2 * f) / (s.h - 2 * f), H = sqrt((area * k) / as), W = H * as, o = [1, 3, 0, 2], big = squarify(o.map((i) => sum(HE[i])), (s.w - W) / 2, (s.h - H) / 2, W, H), B = []; o.forEach((i, z) => { const jo = [0, 1, 2, 3].sort((a, b) => HE[i][b] - HE[i][a]), q = squarify(jo.map((j) => HE[i][j]), ...big[z]); jo.forEach((j, y) => (B[i * 4 + j] = q[y])); }); s.st = { A, B, p, bw }; },
  draw(g, t, s) { const u = t % 9, { A, B, p, bw } = s.st, K = sg(u, 1.6, 4) - sg(u, 6.8, 8.6); A.forEach(([x, y, w, h, i, j, v], q) => { const k = sg(u, 1.6 + q * 0.05, 3.2 + q * 0.05) - sg(u, 6.8 + q * 0.03, 8.2 + q * 0.03), b = B[q], W = lp(w, b[2], k), H = lp(h, b[3], k), X = lp(x, b[0], k), Y = lp(y, b[1], k); R(g, X + 0.6, Y + 0.6, max(0.5, W - 1.2), max(0.5, H - 1.2), s.mix(s.p[i], s.c.panel, j * 0.17)); if (v > 45) T(g, s, v, X + W / 2, Y + H / 2, { col: s.c.panel, a: 2 * k - 1 }); }); HAIR.forEach((n, i) => T(g, s, n, p.l + bw * (i + 0.5), p.b + p.f, { a: 1 - 2 * K })); g.globalAlpha = 1 - K; L(g, p.l, p.b, p.r, p.b, s.c.faint); g.globalAlpha = 1; },
}, {
  name: "Bar tops become a line", group: G9, note: "The bar shrinks to a dot at its top and the dots join up: from counting to following a change. Monthly means in Nottingham.",
  draw(g, t, s) { const u = t % 9, p = mk(s, -0.5, 11.5, 0, 70, { l: 2.6 }), w = p.w / 12, bk = (i) => sg(u, 1.4 + i * 0.06, 2.6 + i * 0.06) - sg(u, 7.2 + i * 0.05, 8.2 + i * 0.05), e = sg(u, 3.2, 4.6) * (1 - sg(u, 6.6, 7.2)); ax(g, s, p, null, [0, 30, 60], { fy: (v) => v + "°" }); const P = seasonAvg.map((v, i) => [p.X(i), p.Y(v)]); P.forEach(([x, y], i) => { const k = bk(i), W = lp(w * 0.76, 7, k), H = lp(p.b - y, 7, k); g.fillStyle = s.a(s.c.accent, lp(0.7, 1, k)); g.beginPath(); g.roundRect(x - W / 2, y - 3.5 * k, W, H, 3.5 * k); g.fill(); T(g, s, MON[i], x, p.b + p.f); }); if (e) S(g, cut(P, e), s.c.accent, 2); cap(g, s, "mean temperature, °F"); },
}, {
  name: "Points unfold into parallel lines", group: G9, note: "The two axes of a scatter plot turn until they are parallel; every point becomes a line, and a good correlation a bundle.",
  draw(g, t, s) { const u = t % 9, k = sg(u, 1.6, 4) - sg(u, 6.8, 8.7), z = min(s.w * 0.62, s.h * 0.74), ox = (s.w - z) / 2, oy = s.h * 0.5 + z * 0.5, a = k * PI / 2, bx = lp(ox, ox + z, k); const xa = (v) => { const w = v * z; return [ox + w * cos(a), oy - w * sin(a)]; }; L(g, ...xa(0), ...xa(1), s.c.muted, 1.4); L(g, bx, oy, bx, oy - z, s.c.muted, 1.4); for (let i = 0; i < 150; i += 2) { const v = zI[i], P = xa(v[2]), Q = [bx, oy - v[3] * z], col = s.p[floor(i / 50)], c = [P[0], Q[1]]; const f0 = 1 - sg(k, 0, 0.5); if (k > 0.02) L(g, P[0], P[1], Q[0], Q[1], s.a(col, 0.35 * sg(k, 0.1, 0.9)), 1); if (f0 > 0) D(g, c[0], c[1], 2.4 * f0, s.a(col, 0.8)); if (k > 0) { D(g, ...P, 1.8 * k, col); D(g, ...Q, 1.8 * k, col); } } const f = fs(s); T(g, s, "petal length", lp(ox + z, ox, k), oy + f, { al: k < 0.5 ? "right" : "center", k: 0.95 }); T(g, s, "petal width", bx, oy - z - f, { al: k < 0.5 ? "left" : "center", k: 0.95 }); },
}, {
  name: "Table of numbers turns into color", group: G9, note: "Digits fade while their cells take a color; the pattern of the seasons is suddenly visible. Nottingham 1920-1927.",
  draw(g, t, s) { const u = t % 8, f = fs(s), p = mk(s, 0, 12, 8, 0, { l: 3.4, r: 0.8, t: 2.2, b: 0.8 }), w = p.w / 12, h = p.h / 8; for (let y = 0; y < 8; y++) { T(g, s, 1920 + y, p.l - f * 0.4, p.t + h * (y + 0.5), { al: "right", col: s.c.faint, k: 0.92 }); for (let m = 0; m < 12; m++) { const k = sg(u, 1.4 + (m + y) * 0.09, 2.4 + (m + y) * 0.09) - sg(u, 6 + (m + y) * 0.04, 7 + (m + y) * 0.04), v = NOT[y * 12 + m], q = (v - 31) / 36; if (k > 0) R(g, p.l + w * m + 0.5, p.t + h * y + 0.5, w - 1, h - 1, s.a(q < 0.5 ? s.mix(s.p[3], s.c.raised, q * 2) : s.mix(s.c.raised, s.p[1], q * 2 - 1), k)); T(g, s, round(v), p.l + w * (m + 0.5), p.t + h * (y + 0.5), { a: 1 - 0.85 * k, col: s.c.ink, k: 0.92 }); } } MON.forEach((m, i) => T(g, s, m, p.l + w * (i + 0.5), p.t - f * 0.9, { col: s.c.faint })); },
}, {
  name: "Heatmap rises into bars in depth", group: G9, note: "A flat grid tilts and each cell becomes a column; useful for an effect, but front columns hide the ones behind.",
  draw(g, t, s) { const u = t % 10, k = sg(u, 1.4, 3.6) - sg(u, 7.4, 9.4), n = 9, z = min(s.w / 17, s.h / 11.5), V = (i, j) => exp(-((i - 2.5) ** 2 + (j - 6) ** 2) / 7) + 0.75 * exp(-((i - 6.5) ** 2 + (j - 2.5) ** 2) / 5) + 0.06, P = (x, y, h) => { const a = [(x - 4.5) * z * 1.15, (y - 4.5) * z * 1.15], b = [(x - y) * z * 0.86, (x + y - 9) * z * 0.45 + z * 1.2]; return [s.w / 2 + lp(a[0], b[0], k), s.h / 2 + lp(a[1], b[1], k) - h * k * z * 5]; }; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = V(i, j), c = s.mix(s.mix(s.c.raised, s.p[2], v * 1.6), s.p[1], v * 1.6 - 0.8), q = 0.06; const A = P(i + q, j + q, v), B = P(i + 1 - q, j + q, v), C = P(i + 1 - q, j + 1 - q, v), E = P(i + q, j + 1 - q, v), C0 = P(i + 1 - q, j + 1 - q, 0), B0 = P(i + 1 - q, j + q, 0), E0 = P(i + q, j + 1 - q, 0); if (k > 0.01) { F(g, [B, C, C0, B0], s.mix(c, s.c.ink, 0.28)); F(g, [E, C, C0, E0], s.mix(c, s.c.ink, 0.14)); } F(g, [A, B, C, E], c); } },
}, {
  name: "Line of days folds into a calendar", group: G9, note: "A run of daily values is cut into weeks and laid out as a calendar, which brings out the weekend. Made-up steps per day.",
  init(s) { s.st.v = rng(84, (i) => cl(0.35 + 0.15 * sin(i / 13) + (i % 7 > 4 ? 0.35 : 0) + gauss(s.rnd) * 0.08, 0.05, 1)); },
  draw(g, t, s) { const u = t % 10, p = mk(s, 0, 84, 0, 1.1, { l: 2, r: 1.2, t: 1.6 }), c = min(p.w / 12, p.h / 7), x0 = p.l + (p.w - 12 * c) / 2, y0 = p.t + (p.h - 7 * c) / 2, K = sg(u, 1.6, 4) - sg(u, 7.4, 9.4); const P = s.st.v.map((v, i) => { const k = sg(u, 1.6 + floor(i / 7) * 0.1, 3 + floor(i / 7) * 0.1) - sg(u, 7.4 + floor(i / 7) * 0.06, 8.8 + floor(i / 7) * 0.06); return [lp(p.X(i + 0.5), x0 + c * (floor(i / 7) + 0.5), k), lp(p.Y(v), y0 + c * ((i % 7) + 0.5), k), k]; }); if (K < 0.7) { g.globalAlpha = cl(1 - K * 1.6); S(g, P, s.c.accent, 1.3); g.globalAlpha = 1; } P.forEach(([x, y, k], i) => { const z = lp(3, c - 2, k); g.fillStyle = s.mix(s.c.accent, s.mix(s.c.raised, s.c.accent, s.st.v[i]), k); g.fillRect(x - z / 2, y - z / 2, z, z); }); "MTWTFSS".split("").forEach((d, i) => T(g, s, d, x0 - p.f, y0 + c * (i + 0.5), { a: K * 2 - 1, col: i > 4 ? s.p[1] : s.c.muted })); g.globalAlpha = 1 - K; L(g, p.l, p.b, p.r, p.b, s.c.faint); g.globalAlpha = 1; },
});

const G10 = "Axes and annotation";
items.push({
  name: "Cut axis exaggerates a difference", group: G10, note: "The same two bars: with an axis that starts at 90 the small gap looks huge. Bars should start at zero.",
  draw(g, t, s) { const u = t % 8, k = sg(u, 1.4, 3.2) - sg(u, 5.6, 7.4), lo = lp(0, 90, k), p = mk(s, 0, 2, lo, lp(110, 100, k), { l: 3.4 }); const st = k > 0.75 ? 2 : k > 0.35 ? 5 : 25; ax(g, s, p, null, rng(60, (i) => i * st).filter((v) => v >= lo - 1e-6 && v <= lp(105, 100, k))); [[94, 0], [98, 1]].forEach(([v, i]) => { R(g, p.X(i + 0.2), p.Y(v), p.w * 0.3, p.b - p.Y(v), s.a(s.p[i], 0.8)); T(g, s, v, p.X(i + 0.5), p.Y(v) - p.f * 0.8, { col: s.c.ink }); }); cap(g, s, `B looks ${((98 - lo) / (94 - lo)).toFixed(1)} times A`); if (k > 0.5) capR(g, s, "axis starts at 90", 2 * k - 1, s.p[1]); },
}, {
  name: "Aspect ratio banks lines to 45 degrees", group: G10, note: "Stretch the sunspot curve: only when typical slopes come near 45 degrees can you see that cycles rise faster than they fall.",
  draw(g, t, s) { const k = 0.5 - 0.5 * cos((t * TAU) / 10), v = SUN.slice(120, 240), f = fs(s), H = lp(s.h - f * 5, (s.h - f * 5) * 0.13, k), y1 = s.h / 2 + H / 2 + f * 0.6, x0 = f * 1.2, W = s.w - 2.4 * f, P = v.map((q, i) => [x0 + (i / 119) * W, y1 - (q / 160) * H]); F(g, [...P, [x0 + W, y1], [x0, y1]], s.a(s.p[1], 0.13)); S(g, P, s.p[1], 1.5); L(g, x0, y1, x0 + W, y1, s.c.faint); let a = 0, w = 0; for (let i = 1; i < 120; i++) { const dx = P[i][0] - P[i - 1][0], dy = abs(P[i][1] - P[i - 1][1]), l = hypot(dx, dy); a += l * atan2(dy, dx); w += l; } cap(g, s, "sunspots, 1820-1939"); capR(g, s, "mean slope " + ((a / w) * 57.2958).toFixed(0) + "°"); },
}, {
  name: "Callout explains one point", group: G10, note: "A ring closes on the point, a leader line grows, and a short sentence appears. Airline passengers, 1949-1960.",
  draw(g, t, s) { const u = t % 8, p = mk(s, 0, 143, 80, 660, { l: 3 }), P = AIR.map((v, i) => [p.X(i), p.Y(v)]); ax(g, s, p, null, [200, 400, 600]); S(g, P, s.c.muted, 1.4); const i = 138, a = P[i], k1 = sg(u, 0.8, 1.6), k2 = sg(u, 1.6, 2.4), k3 = lin(u, 2.4, 3), o = 1 - lin(u, 7.3, 7.9); g.globalAlpha = o; O(g, ...a, lp(26, 7, k1), s.a(s.p[1], k1), 1.8); D(g, ...a, 3 * k1, s.p[1]); const e = [p.X(74), p.Y(545)]; if (k2) S(g, cut([[a[0] - 7, a[1]], [e[0] + p.f, a[1]], [e[0] + p.f * 0.2, e[1]]], k2), s.p[1], 1.2); T(g, s, "July 1960: 622,000", e[0], e[1], { al: "right", a: k3 * o, col: s.c.ink, serif: 1, k: 1.2 }); T(g, s, "the highest month", e[0], e[1] + p.f * 1.4, { al: "right", a: k3 * o, serif: 1, it: 1, k: 1.1 }); g.globalAlpha = 1; },
}, {
  name: "Threshold band marks the bad days", group: G10, note: "A limit line slides in; only the parts of the curve above it change color, and their days are counted. Made-up readings.",
  init(s) { s.st.v = rng(120, (i) => 5 + 2 * sin(i / 9) + 1.4 * sin(i / 3.7 + 1) + gauss(s.rnd) * 0.25); },
  draw(g, t, s) { const u = t % 9, v = s.st.v, p = mk(s, 0, 119, 0, 10, { l: 1.4 }), y = lp(10, 6.4, sg(u, 1, 2.6)) + 0.9 * sin(max(0, u - 3.4) * 1.05) * (1 - lin(u, 8, 9)), P = v.map((q, i) => [p.X(i), p.Y(q)]); R(g, p.l, p.t, p.w, p.Y(y) - p.t, s.a(s.p[1], 0.08)); L(g, p.l, p.b, p.r, p.b, s.c.faint); S(g, P, s.c.muted, 1.4); g.save(); g.beginPath(); g.rect(0, 0, s.w, p.Y(y)); g.clip(); F(g, [...P, [p.r, p.b], [p.l, p.b]], s.a(s.p[1], 0.35)); S(g, P, s.p[1], 2); g.restore(); L(g, p.l, p.Y(y), p.r, p.Y(y), s.p[1], 1.2, [4, 3]); cap(g, s, "above the limit: " + v.filter((q) => q > y).length + " days"); },
}, {
  name: "Legend moves to the lines", group: G10, note: "The names leave the legend box and sit at the ends of their lines, so the eye does not travel. Made-up data.",
  init(s) { s.st.v = rng(4, (j) => { let x = 4 + j * 0.6; return rng(40, () => (x += (j - 1.4) * 0.075 + gauss(s.rnd) * 0.14)); }); },
  draw(g, t, s) { const u = t % 8, p = mk(s, 0, 39, -1.6, 15, { l: 1.2, r: 5 }), N = ["north", "east", "south", "west"]; L(g, p.l, p.b, p.r, p.b, s.c.faint); const K = sg(u, 1.4, 2.8) - sg(u, 6.4, 7.6); g.globalAlpha = 1 - K; g.strokeStyle = s.c.line; g.strokeRect(p.l + p.f * 0.4, p.t - p.f * 0.6, p.f * 6.4, p.f * 6); g.globalAlpha = 1; s.st.v.forEach((v, j) => { const k = sg(u, 1.4 + j * 0.15, 2.8 + j * 0.15) - sg(u, 6.4 + j * 0.1, 7.6 + j * 0.1), P = v.map((q, i) => [p.X(i), p.Y(q)]); S(g, P, s.p[j], 1.8); const lx = p.l + p.f * 2.4, ly = p.t + p.f * (0.4 + j * 1.35); g.globalAlpha = 1 - k; L(g, lx - p.f * 1.5, ly, lx - p.f * 0.4, ly, s.p[j], 2); g.globalAlpha = 1; T(g, s, N[j], lp(lx, p.r + p.f * 0.5, k), lp(ly, P[39][1], k), { al: "left", col: s.mix(s.c.ink, s.p[j], k) }); }); },
}, {
  name: "Straight grid wraps into polar", group: G10, note: "The x axis becomes an angle and the y axis a radius, so a wave becomes a flower. The curve is 2 + cos 5x.",
  draw(g, t, s) { const u = t % 10, k = sg(u, 1.4, 4.4) - sg(u, 7.2, 9.6), m = min(s.w, s.h), sp = max(1e-3, TAU * k), W = lp(s.w * 0.86, TAU * m * 0.15, k), rad = W / sp, H = m * 0.145; const P = (x, y) => { const a = (x - 0.5) * sp - PI / 2, base = lp(s.h * 0.5 + H * 1.5, s.h / 2, k); const rr = lp(rad, 0, k * k) + y * H; return [s.w / 2 + rr * cos(a), base + lp(rad, 0, k * k) + rr * sin(a)]; }; for (let i = 0; i <= 12; i++) S(g, rng(8, (j) => P(i / 12, (j / 7) * 3)), s.c.line, 1); for (let y = 0; y <= 3; y++) S(g, rng(81, (i) => P(i / 80, y)), y ? s.c.line : s.c.faint, 1); const c = rng(241, (i) => P(i / 240, 2 + cos((5 * i * TAU) / 240))); S(g, c, s.c.accent, 2.2); const q = (t * 0.14) % 1; D(g, ...P(q, 2 + cos(5 * q * TAU)), 4, s.p[1]); L(g, ...P(q, 0), ...P(q, 2 + cos(5 * q * TAU)), s.a(s.p[1], 0.6), 1.2); },
}, {
  name: "Chart lies down for long labels", group: G10, note: "Columns turn into horizontal bars, and names that had to be tilted can be read. Continent areas, million square km.",
  draw(g, t, s) { const u = t % 9, k = sg(u, 1.6, 3.8) - sg(u, 6.8, 8.7), V = [["Asia", 44.6], ["Africa", 30.4], ["North America", 24.7], ["South America", 17.8], ["Antarctica", 14.2], ["Europe", 10.2], ["Oceania", 8.5]], f = fs(s), n = 7, a = { l: f * 5, b: s.h - f * 7.2, w: s.w - f * 6.4, h: s.h - f * 8.8 }, b = { l: f * 8.6, t: f * 1, w: s.w - f * 11.6, h: s.h - f * 2 }; V.forEach(([m, v], i) => { const cw = a.w / n, bh = b.h / n, e = sg(k, i * 0.04, 0.76 + i * 0.04), A = [a.l + cw * (i + 0.14), a.b - (v / 45) * a.h, cw * 0.72, (v / 45) * a.h], B = [b.l, b.t + bh * (i + 0.14), (v / 45) * b.w, bh * 0.72], q = A.map((x, j) => lp(x, B[j], e)); R(g, ...q, s.a(s.c.accent, 0.8)); g.save(); g.translate(lp(a.l + cw * (i + 0.6), b.l - f * 0.6, e), lp(a.b + f * 0.9, b.t + bh * (i + 0.5), e)); g.rotate(lp(-0.85, 0, e)); T(g, s, m, 0, 0, { al: "right", serif: 1, k: 1.05, col: s.c.ink }); g.restore(); T(g, s, v, lp(a.l + cw * (i + 0.5), b.l + (v / 45) * b.w + f * 1.6, e), lp(A[1] - f * 0.8, b.t + bh * (i + 0.5), e), { k: 0.92 }); }); },
}, {
  name: "Broken axis folds a giant bar", group: G10, note: "One value is far larger than the rest: the bar is cut, the axis shows a gap, and the small bars become readable. Made-up values.",
  draw(g, t, s) { const u = t % 9, k = sg(u, 1.6, 3.4) - sg(u, 7, 8.6), p = mk(s, 0, 5, 0, 1, { l: 3 }), V = [6, 9, 100, 4, 12], br = 0.66, Y = (v) => { const a = v / 108, b = v <= 15 ? (v / 15) * br : v < 90 ? br + 0.06 : br + 0.08 + ((v - 90) / 18) * (1 - br - 0.08); return p.Y(lp(a, b, k)); }; for (const [v, a] of [[0, 1], [5, k], [10, k], [15, k], [50, 1 - k], [100, 1]]) { g.globalAlpha = a; L(g, p.l, Y(v), p.r, Y(v), v ? s.c.line : s.c.faint); T(g, s, v, p.l - 5, Y(v), { al: "right", col: s.c.faint, k: 0.92, a }); } V.forEach((v, i) => { R(g, p.X(i + 0.18), Y(v), p.w * 0.128, p.b - Y(v), i === 2 ? s.p[1] : s.a(s.c.accent, 0.8)); T(g, s, v, p.X(i + 0.5), Y(v) - p.f * 0.8, { col: s.c.ink }); }); if (k > 0) { const y = p.Y(br + 0.045), z = p.f * 0.35 * k; for (const x0 of [p.l, p.X(2.1)]) { const w = x0 === p.l ? p.f * 0.9 : p.w * 0.16, q = rng(9, (i) => [x0 + (w * i) / 8, y + (i % 2 ? -1 : 1) * p.f * 0.22]); F(g, [...q.map((v) => [v[0], v[1] - z]), ...[...q].reverse().map((v) => [v[0], v[1] + z])], s.c.panel); S(g, q.map((v) => [v[0], v[1] - z]), s.c.muted, 1); S(g, q.map((v) => [v[0], v[1] + z]), s.c.muted, 1); } } },
}, {
  name: "Labels push each other apart", group: G10, note: "Names at the line ends collide; a small relaxation moves them until all can be read, and thin leaders keep the link.",
  init(s) { s.st.v = [["Ada", 5.1], ["Emmy", 5.4], ["Kurt", 4.9], ["Alan", 8.2], ["Grace", 5.25], ["Haskell", 2.2], ["Alonzo", 2.0]]; },
  draw(g, t, s) { const u = t % 8, k = sg(u, 1.2, 2.8) - sg(u, 6.4, 7.6), p = mk(s, 0, 1, 0, 10, { l: 1.4, r: 8, t: 1.2, b: 1.2 }), v = s.st.v, o = rng(7).sort((a, b) => p.Y(v[a][1]) - p.Y(v[b][1])), y = o.map((i) => p.Y(v[i][1])), h = p.f * 1.35; for (let q = 0; q < 60; q++) for (let i = 1; i < 7; i++) { const d = h - (y[i] - y[i - 1]); if (d > 0) { y[i] += d / 2; y[i - 1] -= d / 2; } } o.forEach((i, z) => { const [n, e] = v[i], Y = p.Y(e), c = s.p[i % 6], q = lp(Y, y[z], k), st = p.Y(5 + 2 * sin(i * 2.3)); S(g, rng(31, (j) => { const x = j / 30; return [p.X(x), lp(st, Y, ez(x)) + sin(x * 9 + i) * p.f * 0.7 * (1 - x)]; }), c, 1.6); D(g, p.r, Y, 2.6, c); S(g, [[p.r + 3, Y], [p.r + p.f * 1.4, q], [p.r + p.f * 1.7, q]], s.a(c, 0.5 * k), 1); T(g, s, n, p.r + p.f * lp(0.7, 2, k), q, { al: "left", serif: 1, k: 1.15, col: c }); }); },
}, {
  name: "Two y axes can say anything", group: G10, note: "Slide and stretch the second axis and two unrelated series seem to move together, or not at all. Made-up data.",
  init(s) { s.st.a = rng(50, (i) => 3 + i * 0.05 + 0.6 * sin(i / 6)); s.st.b = rng(50, (i) => 40 + i * 0.9 + 9 * sin(i / 4 + 2)); },
  draw(g, t, s) { const k = 0.5 - 0.5 * cos((t * TAU) / 10), p = mk(s, 0, 49, 2, 7, { l: 2.4, r: 3.4 }), lo = lp(20, -160, k), hi = lp(105, 300, k); ax(g, s, p, null, [2, 4, 6]); const Y = (v) => p.b - ((v - lo) / (hi - lo)) * p.h; L(g, p.r, p.t, p.r, p.b, s.p[1], 1); const st = hi - lo > 260 ? 100 : hi - lo > 130 ? 50 : 20; for (let v = ceil(lo / st) * st; v <= hi; v += st) { L(g, p.r, Y(v), p.r + 4, Y(v), s.p[1]); T(g, s, v, p.r + 6, Y(v), { al: "left", col: s.p[1], k: 0.92 }); } S(g, s.st.a.map((v, i) => [p.X(i), p.Y(v)]), s.p[0], 2); S(g, s.st.b.map((v, i) => [p.X(i), Y(v)]), s.p[1], 2); cap(g, s, k > 0.5 ? "B looks flat" : "B looks steep"); },
}, {
  name: "Ticks refine as the axis zooms", group: G10, note: "Zoom from 0-100 down to a hundredth: finer ticks fade in only when there is room for their labels.",
  draw(g, t, s) { const z = (0.5 - 0.5 * cos((t * TAU) / 14)) * 3.6, W = 100 / 10 ** z, c = lp(50, 31.416, cl(z * 1.4)), a = c - W / 2, f = fs(s), x0 = f, w = s.w - 2 * f, X = (v) => x0 + ((v - a) / W) * w, y = s.h * 0.56; L(g, x0, y, x0 + w, y, s.c.ink, 1.3); for (let e = 1; e >= -4; e--) for (const [m, q] of [[10, 0], [5, 1]]) { const d = (10 ** e * m) / 10, px = (d / W) * w, dg = max(0, q && e <= 0 ? 1 - e : -(e - 1)), need = (dg ? 3 + dg : 3) * f * 0.75, al = cl((px - need) / (need * 0.6)), h = cl((px - 3) / 26); if (h <= 0 || px > w * 3) continue; for (let i = ceil((a - 1e-9) / d); i * d <= a + W + 1e-9; i++) { const v = i * d; if (e < 1 || q) { const big = q ? d * 2 : d * 10; if (!q && abs(v / big - round(v / big)) < 1e-6) continue; if (q && abs(v / big - round(v / big)) < 1e-6) continue; if (!q && abs(v / (d * 5) - round(v / (d * 5))) < 1e-6) continue; } L(g, X(v), y, X(v), y - f * (0.4 + 1.5 * h), s.a(s.c.muted, 0.3 + 0.7 * h), 1); if (al > 0 && X(v) > f * 1.5 && X(v) < s.w - f * 1.5) T(g, s, +v.toFixed(4), X(v), y + f * 1.1, { a: al, col: s.c.ink }); } } F(g, [[X(31.4159), y - f * 2.4], [X(31.4159) - 5, y - f * 3.2], [X(31.4159) + 5, y - f * 3.2]], s.p[1]); T(g, s, "10π", X(31.4159), y - f * 4, { col: s.p[1], serif: 1, k: 1.2 }); cap(g, s, "window " + (W < 1 ? W.toFixed(2) : W.toFixed(0))); },
}, {
  name: "One line steps out of the crowd", group: G10, note: "Gray lines for context, one in color with its name; the highlight walks from line to line. Computed random walks.",
  init(s) { s.st.v = rng(14, () => { let x = 0; return rng(50, () => (x += gauss(s.rnd) * 0.5)); }); s.st.m = max(...s.st.v.flat().map(abs)) * 1.05; },
  draw(g, t, s) { const [i, u] = phase(t, 1.8, 14), k = sg(u, 0, 0.6), p = mk(s, 0, 49, -s.st.m, s.st.m, { l: 1.2, r: 4.6, b: 1.2 }), pr = (i + 13) % 14, P = (q) => s.st.v[q].map((v, x) => [p.X(x), p.Y(v)]); s.st.v.forEach((_, q) => S(g, P(q), s.a(s.c.faint, 0.4), 1)); S(g, P(pr), s.a(s.p[pr % 6], 1 - k), 2); const c = s.p[i % 6], e = cut(P(i), 0.05 + 0.95 * k); S(g, e, s.c.panel, 5); S(g, e, c, 2.4); D(g, ...e[e.length - 1], 3.5, c); T(g, s, "run " + (i + 1), p.r + 5, P(i)[49][1], { al: "left", a: k * 2 - 1, col: c, b: 1 }); },
}, {
  name: "Crosshair reads every series", group: G10, note: "A vertical rule moves along the time axis and all values at that date are read at once. Follows the pointer. Made-up data.",
  init(s) { s.st.v = rng(3, (j) => { let x = 3 + j * 2; return rng(60, () => (x += gauss(s.rnd) * 0.3 + (5 - x) * 0.02)); }); },
  draw(g, t, s) { const p = mk(s, 0, 59, 0, 10, { l: 1.4, r: 1.4 }), x = s.mx !== null ? cl((s.mx - p.l) / p.w) * 59 : 29.5 + 27 * sin(t * 0.55), i = min(58, floor(x)); ax(g, s, p, [0, 20, 40]); const w = p.f * 4.4, right = p.X(x) + w + p.f < s.w; const vals = s.st.v.map((v, j) => { S(g, v.map((q, z) => [p.X(z), p.Y(q)]), s.p[j], 1.7); return lp(v[i], v[i + 1], x - i); }); L(g, p.X(x), p.t - p.f * 0.4, p.X(x), p.b, s.c.ink, 1); vals.forEach((v, j) => { D(g, p.X(x), p.Y(v), 4, s.c.panel); D(g, p.X(x), p.Y(v), 3, s.p[j]); }); const bx = right ? p.X(x) + p.f * 0.7 : p.X(x) - w - p.f * 0.7, by = p.t - p.f * 0.4; R(g, bx, by, w, p.f * 4.4, s.a(s.c.panel, 0.92)); g.strokeStyle = s.c.line; g.lineWidth = 1; g.strokeRect(bx, by, w, p.f * 4.4); rng(3).sort((a, b) => vals[b] - vals[a]).forEach((j, z) => { D(g, bx + p.f * 0.8, by + p.f * (0.9 + z * 1.3), 2.6, s.p[j]); T(g, s, vals[j].toFixed(1), bx + w - p.f * 0.6, by + p.f * (0.9 + z * 1.3), { al: "right", col: s.c.ink }); }); cap(g, s, "day " + round(x)); },
}, {
  name: "Fisheye axis magnifies the middle", group: G10, note: "Graphical fisheye by Sarkar and Brown: space near the focus stretches, the edges stay in view. Move the pointer.",
  src: "https://doi.org/10.1145/142750.142763",
  init(s) { s.st.v = rng(140, () => [cl(0.5 + gauss(s.rnd) * 0.19, 0.02, 0.98), cl(0.5 + gauss(s.rnd) * 0.19, 0.02, 0.98)]); },
  draw(g, t, s) { const m = 8, fx = s.mx !== null ? cl(s.mx / s.w, 0.05, 0.95) : 0.5 + 0.28 * sin(t * 0.6), fy = s.my !== null ? cl(s.my / s.h, 0.05, 0.95) : 0.5 + 0.26 * sin(t * 0.85), d = 3.2 * sg(t, 0.3, 1.6), w = (x, f) => { const M = x < f ? f : 1 - f, q = abs(x - f) / M; return f + (x < f ? -1 : 1) * M * (((d + 1) * q) / (d * q + 1)); }, X = (x) => m + w(x, fx) * (s.w - 2 * m), Y = (y) => m + w(y, fy) * (s.h - 2 * m); for (let i = 0; i <= 16; i++) { L(g, X(i / 16), m, X(i / 16), s.h - m, s.c.line); L(g, m, Y(i / 16), s.w - m, Y(i / 16), s.c.line); } s.st.v.forEach(([x, y]) => { const q = 1 / (1 + 5 * hypot(x - fx, y - fy)); D(g, X(x), Y(y), 1.4 + 4.5 * q, s.a(s.mix(s.c.muted, s.p[1], q * 1.6), 0.85)); }); },
});
const cat = { id: "charts", title: "Charts", blurb: "Lines, bars, distributions, flows, uncertainty and statistics, each with its natural way to appear, to update, or to become another chart.", items };
export default cat;
