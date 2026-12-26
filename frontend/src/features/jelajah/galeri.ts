import type { FotoMentah } from "./tempat";

/**
 * More photos per place, after its main one. The file is
 * `public/foto/jelajah/<slug>-<n>.jpg`, counting from 2. A place without an
 * entry has no other openly licensed photo that surely shows it.
 */
export const GALERI: Record<string, readonly FotoMentah[]> = {
  "pulau-harapan": [
    { alt: "Kapal kayu bersandar di dermaga Pulau Harapan.", oleh: "Mujiyono SPt", lisensi: "CC BY-SA 4.0", id: 106175631 },
    { alt: "Kapal motor kayu di laut dalam perjalanan ke Pulau Harapan.", oleh: "Mujiyono SPt", lisensi: "CC BY-SA 4.0", id: 106426890 },
  ],
  "pulau-pari": [
    { alt: "Dermaga Pulau Pari dengan air toska dan pohon cemara.", oleh: "Sasmitaayunani", lisensi: "CC BY-SA 4.0", id: 79242154 },
    { alt: "Senja di Pantai Pasir Perawan, Pulau Pari.", oleh: "Ramada Febrian", lisensi: "CC BY-SA 4.0", id: 89948872 },
    { alt: "Perahu nelayan berjajar di tepi Pulau Pari.", oleh: "Hilman 27", lisensi: "CC BY-SA 4.0", id: 90115703 },
  ],
  "pulau-kelor": [
    { alt: "Laut terlihat dari jendela benteng bata di Pulau Kelor.", oleh: "22Kartika", lisensi: "CC BY-SA 3.0", id: 26041410 },
    { alt: "Pantai Pulau Kelor dengan sisa tembok bata di tepi air.", oleh: "Andy lesmana", lisensi: "CC BY-SA 3.0", id: 29347325 },
    { alt: "Orang berkayak mengelilingi Pulau Kelor.", oleh: "Phetoy6", lisensi: "CC0", id: 197508393 },
  ],
  "pulau-peucang": [
    { alt: "Dermaga kayu di atas air jernih Pulau Peucang.", oleh: "NiaKurniawati11", lisensi: "CC BY-SA 4.0", id: 59878946 },
    { alt: "Babi hutan berjalan di pasir putih Pulau Peucang.", oleh: "Dewicilay", lisensi: "CC BY-SA 4.0", id: 90802581 },
    { alt: "Air hijau di depan hutan Pulau Peucang.", oleh: "Pertiwiputami", lisensi: "CC BY-SA 4.0", id: 79004455 },
  ],
  "tanjung-lesung": [
    { alt: "Pagi merah muda di pantai berbatu Tanjung Lesung.", oleh: "Bukhoriiksan", lisensi: "CC BY-SA 4.0", id: 59023710 },
    { alt: "Air tenang di Pantai Tanjung Lesung.", oleh: "Novembrizthar", lisensi: "CC BY-SA 4.0", id: 60526147 },
    { alt: "Dermaga kayu Tanjung Lesung di bawah langit mendung.", oleh: "Rizky derian", lisensi: "CC BY-SA 4.0", id: 60468490 },
  ],
  "sawarna": [
    { alt: "Dua batu karang besar Tanjung Layar di Sawarna.", oleh: "Husni Mubarok", lisensi: "CC BY-SA 2.0", id: 57696839 },
    { alt: "Peselancar di ombak Pantai Sawarna.", oleh: "nugroho.dewanto", lisensi: "CC BY 3.0", id: 53731274 },
    { alt: "Tebing hijau di tepi Pantai Sawarna.", oleh: "Webyyolannisa", lisensi: "CC BY-SA 4.0", id: 59519241 },
  ],
  "mangrove-angke": [
    { alt: "Jembatan kayu di hutan mangrove Angke Kapuk.", oleh: "Macipul", lisensi: "CC BY-SA 4.0", id: 89160566 },
    { alt: "Lorong air di antara pohon mangrove Angke Kapuk.", oleh: "Cklaauwt", lisensi: "CC BY-SA 4.0", id: 196569111 },
    { alt: "Deretan pondok di atas air di antara mangrove.", oleh: "Macipul", lisensi: "CC BY-SA 4.0", id: 88204454 },
  ],
  "hutan-kota-gbk": [
    { alt: "Rumput Hutan Kota GBK dengan gedung Jakarta di belakangnya.", oleh: "Masayujuwairia", lisensi: "CC0", id: 157778109 },
    { alt: "Jembatan kecil di atas kolam Hutan Kota GBK.", oleh: "Baqotun0023", lisensi: "CC BY-SA 4.0", id: 150027301 },
    { alt: "Jalan setapak di Hutan Kota GBK.", oleh: "Baqotun0023", lisensi: "CC BY-SA 4.0", id: 150027358 },
  ],
  "tebet-eco-park": [
    { alt: "Jembatan oranye Tebet Eco Park di antara pohon.", oleh: "Zhmila", lisensi: "CC0", id: 168740891 },
    { alt: "Sungai yang membelah Tebet Eco Park.", oleh: "Irvan Ary Maulana", lisensi: "CC BY-SA 4.0", id: 149997065 },
    { alt: "Area duduk bertingkat di tengah pepohonan Tebet Eco Park.", oleh: "RasyaAbhirama13", lisensi: "CC BY-SA 4.0", id: 144303069 },
  ],
  "curug-cikaso": [
    { alt: "Curug Cikaso dibingkai pepohonan.", oleh: "Wilgisandes", lisensi: "CC BY-SA 4.0", id: 59597913 },
    { alt: "Tirai air Curug Cikaso di tebing yang ditumbuhi tanaman.", oleh: "Gink Abay", lisensi: "CC BY-SA 4.0", id: 163902364 },
    { alt: "Tiga aliran Curug Cikaso jatuh ke kolam hijau.", oleh: "Mahmur marganti", lisensi: "CC BY-SA 3.0", id: 26428394 },
  ],
  "curug-cimarinjung": [
    { alt: "Curug Cimarinjung di balik sinar matahari.", oleh: "Eurekalabdawara", lisensi: "CC BY-SA 4.0", id: 60484992 },
    { alt: "Arus deras Curug Cimarinjung di tebing cokelat.", oleh: "Aavisena", lisensi: "CC BY-SA 4.0", id: 170608827 },
  ],
  "setu-babakan": [
    { alt: "Rumah panggung Betawi di tepi air Setu Babakan.", oleh: "RasyaAbhirama13", lisensi: "CC BY-SA 4.0", id: 195350680 },
    { alt: "Kawasan Setu Babakan dilihat dari udara.", oleh: "Ariearlu", lisensi: "CC BY-SA 4.0", id: 112226726 },
    { alt: "Rumah Betawi dan halaman hijau di Setu Babakan.", oleh: "RasyaAbhirama13", lisensi: "CC BY-SA 4.0", id: 195330479 },
  ],
  "waduk-jatiluhur": [
    { alt: "Senja ungu di Waduk Jatiluhur.", oleh: "Cep Budhi Darma", lisensi: "CC BY-SA 4.0", id: 78679592 },
    { alt: "Perahu melintas di air tenang Waduk Jatiluhur.", oleh: "Herusutimbul", lisensi: "CC BY-SA 4.0", id: 113863681 },
    { alt: "Waduk Jatiluhur dan perbukitannya dari ketinggian.", oleh: "Ocyid", lisensi: "CC BY-SA 4.0", id: 59840147 },
  ],
  "kebun-raya-bogor": [
    { alt: "Kolam teratai di Kebun Raya Bogor.", oleh: "Arabsalam", lisensi: "CC BY-SA 4.0", id: 49730741 },
    { alt: "Jembatan gantung merah di Kebun Raya Bogor.", oleh: "Arabsalam", lisensi: "CC BY-SA 4.0", id: 49731085 },
    { alt: "Jalan taman dengan semak yang dipangkas rapi di Kebun Raya Bogor.", oleh: "Arabsalam", lisensi: "CC BY-SA 4.0", id: 49729430 },
  ],
  "situ-gunung": [
    { alt: "Pagi keemasan di tepi Situ Gunung.", oleh: "Kerildoank", lisensi: "CC BY-SA 4.0", id: 59618472 },
    { alt: "Hutan terpantul di air biru Situ Gunung.", oleh: "Pipingrkt", lisensi: "CC BY-SA 4.0", id: 59794207 },
    { alt: "Situ Gunung di bawah langit cerah.", oleh: "Rizal Muhaemin 3", lisensi: "CC BY-SA 4.0", id: 164955072 },
  ],
  "kebun-raya-cibodas": [
    { alt: "Lereng taman berwarna-warni di Kebun Raya Cibodas.", oleh: "Hullie", lisensi: "CC BY 2.5", id: 1393110 },
    { alt: "Air mancur di kolam Kebun Raya Cibodas.", oleh: "Ariq Jauhardian", lisensi: "CC BY-SA 4.0", id: 106135891 },
    { alt: "Padang rumput luas di Kebun Raya Cibodas.", oleh: "SunDawn", lisensi: "CC BY-SA 4.0", id: 122423996 },
  ],
  "curug-cibeureum": [
    { alt: "Pelangi tipis di kaki Curug Cibeureum.", oleh: "Toni Wöhrl", lisensi: "CC BY-SA 4.0", id: 49593414 },
    { alt: "Curug Cibeureum jatuh di dinding batu berlumut.", oleh: "Eko Raharjo", lisensi: "CC BY-SA 4.0", id: 59601126 },
    { alt: "Curug Cibeureum dan batu-batu di bawahnya.", oleh: "Adebagja", lisensi: "CC BY-SA 4.0", id: 148765573 },
  ],
  "gunung-salak": [
    { alt: "Gunung Salak di atas atap rumah kota Bogor.", oleh: "Ehamberg", lisensi: "CC BY-SA 3.0", id: 19391553 },
    { alt: "Gunung Salak dilihat dari kebun di desa.", oleh: "Edward Stefanus Murdani", lisensi: "CC BY-SA 4.0", id: 48906446 },
    { alt: "Gunung Salak di kejauhan dari perbukitan.", oleh: "Hiroshi sanjuro", lisensi: "CC BY-SA 4.0", id: 48907038 },
  ],
  "gunung-gede": [
    { alt: "Puncak Gunung Gede dan Pangrango di atas kabut.", oleh: "Fahri Rizki Hamdani", lisensi: "CC BY-SA 4.0", id: 78700531 },
    { alt: "Gunung Gede dilihat dari Cicurug.", oleh: "Rintojiang", lisensi: "CC BY-SA 4.0", id: 49723931 },
    { alt: "Asap di dinding kawah Gunung Gede.", oleh: "YOVAN OKTA ANANDA", lisensi: "CC BY-SA 4.0", id: 60254876 },
  ],
  "babakan-siliwangi": [
    { alt: "Jembatan kayu di bawah daun hijau dan kuning Babakan Siliwangi.", oleh: "Naufal Farras", lisensi: "CC BY-SA 4.0", id: 93037680 },
    { alt: "Jembatan tinggi di antara pohon Babakan Siliwangi.", oleh: "Pijri Paijar", lisensi: "CC BY-SA 4.0", id: 155660094 },
  ],
  "curug-dago": [
    { alt: "Rumah prasasti merah di depan Curug Dago.", oleh: "Pijri Paijar", lisensi: "CC BY-SA 4.0", id: 155658952 },
    { alt: "Sungai kecil di celah batu dekat Curug Dago.", oleh: "M.M.Minderhoud (Michiel1972)", lisensi: "CC BY-SA 3.0", id: 29123011 },
  ],
  "tahura-djuanda": [
    { alt: "Jembatan menuju hutan Tahura Djuanda.", oleh: "Devitapra", lisensi: "CC BY-SA 3.0", id: 59144484 },
    { alt: "Pondok di antara pohon pinus Tahura Djuanda.", oleh: "Devitapra", lisensi: "CC BY-SA 3.0", id: 59144421 },
    { alt: "Danau kecil di balik pohon Tahura Djuanda.", oleh: "Devitapra", lisensi: "CC BY-SA 3.0", id: 59144478 },
  ],
  "tebing-keraton": [
    { alt: "Jalur kayu menuju tepi Tebing Keraton.", oleh: "Cep Budhi Darma", lisensi: "CC BY-SA 4.0", id: 78683185 },
    { alt: "Kabut di lembah saat fajar dari Tebing Keraton.", oleh: "Muhammad Fridho Damora Harahap", lisensi: "CC BY-SA 4.0", id: 87782866 },
    { alt: "Punggungan hijau Tebing Keraton.", oleh: "Cep Budhi Darma", lisensi: "CC BY-SA 4.0", id: 78683220 },
  ],
  "bukit-moko": [
    { alt: "Barisan pinus di Bukit Moko.", oleh: "Alda 77", lisensi: "CC BY-SA 4.0", id: 60144331 },
    { alt: "Lampu kota Bandung malam hari dari Bukit Moko.", oleh: "Farid Rafif", lisensi: "CC BY-SA 4.0", id: 52170412 },
    { alt: "Kebun dan lembah hijau dilihat dari puncak Bukit Moko.", oleh: "Maxthemagi", lisensi: "CC BY-SA 4.0", id: 60488494 },
  ],
  "orchid-forest": [
    { alt: "Anggrek ungu di Orchid Forest Cikole.", oleh: "Pijri Paijar", lisensi: "CC BY-SA 4.0", id: 128415493 },
    { alt: "Anggrek bulan putih di Orchid Forest Cikole.", oleh: "Raflinoer32", lisensi: "CC BY-SA 4.0", id: 128416948 },
    { alt: "Bunga anthurium merah di Orchid Forest Cikole.", oleh: "Raflinoer32", lisensi: "CC BY-SA 4.0", id: 128417415 },
  ],
  "curug-cimahi": [
    { alt: "Curug Cimahi dari atas, di tengah hutan.", oleh: "Cep Budhi Darma", lisensi: "CC BY-SA 4.0", id: 183908085 },
    { alt: "Tangga berpagar lengkung menuju Curug Cimahi.", oleh: "Cep Budhi Darma", lisensi: "CC BY-SA 4.0", id: 183908078 },
    { alt: "Panggung pandang di depan Curug Cimahi.", oleh: "Cep Budhi Darma", lisensi: "CC BY-SA 4.0", id: 183908063 },
  ],
  "tangkuban-parahu": [
    { alt: "Air hijau pucat di dasar Kawah Ratu.", oleh: "Glasreifen", lisensi: "CC BY-SA 4.0", id: 48805109 },
    { alt: "Cahaya sore di Kawah Ratu Tangkuban Parahu.", oleh: "Cyb54m", lisensi: "CC BY-SA 4.0", id: 59647900 },
    { alt: "Bunga cantigi di bibir kawah yang berkabut.", oleh: "ReginaSalsabila", lisensi: "CC BY-SA 4.0", id: 79310021 },
  ],
  "stone-garden": [
    { alt: "Gazebo di antara batu kapur Stone Garden.", oleh: "Kontributorcommons", lisensi: "CC BY-SA 4.0", id: 58598777 },
    { alt: "Puncak batu Stone Garden di bawah awan mendung.", oleh: "Nba.shf", lisensi: "CC BY-SA 4.0", id: 87466521 },
  ],
  "sanghyang-kenit": [
    { alt: "Mulut gua Sanghyang Kenit.", oleh: "Ardiishere", lisensi: "CC0", id: 175728371 },
    { alt: "Tepi sungai Citarum yang tenang di Sanghyang Kenit.", oleh: "Ardiishere", lisensi: "CC0", id: 175728366 },
    { alt: "Batu-batu kali di bawah tebing Sanghyang Kenit.", oleh: "Ardiishere", lisensi: "CC0", id: 175728367 },
  ],
  "sanghyang-heuleut": [
    { alt: "Kolam Sanghyang Heuleut dengan air terjun kecil.", oleh: "Uzi herang", lisensi: "CC BY-SA 4.0", id: 64026250 },
    { alt: "Lapisan batu miring di Sanghyang Heuleut.", oleh: "NFarras", lisensi: "CC BY-SA 4.0", id: 152479338 },
    { alt: "Kolam hijau Sanghyang Heuleut dilihat dari atas.", oleh: "NFarras", lisensi: "CC BY-SA 4.0", id: 152479330 },
  ],
  "curug-malela": [
    { alt: "Air terjun Curug Malela dari dekat di bawah langit biru.", oleh: "Priskamarsila29", lisensi: "CC BY-SA 4.0", id: 195571171 },
    { alt: "Curug Malela dan batu besar di depannya.", oleh: "Harry.r.sumartono", lisensi: "CC BY-SA 4.0", id: 59670942 },
  ],
  "gunung-puntang": [
    { alt: "Lereng hutan Gunung Puntang.", oleh: "YogiYY", lisensi: "CC BY-SA 4.0", id: 77656011 },
    { alt: "Sisa tembok stasiun radio Malabar di hutan pinus Gunung Puntang.", oleh: "PutriAM", lisensi: "CC BY-SA 4.0", id: 77660089 },
    { alt: "Curug Siliwangi di Gunung Puntang.", oleh: "Ilham jayakesuma", lisensi: "CC BY-SA 4.0", id: 117661245 },
  ],
  "kebun-teh-malabar": [
    { alt: "Pemetik teh dengan keranjang di Kebun Teh Malabar.", oleh: "DANIEL JULIE", lisensi: "CC BY 2.0", id: 17235784 },
    { alt: "Bukit teh Malabar yang tertata berbaris.", oleh: "DANIEL JULIE", lisensi: "CC BY 2.0", id: 17235843 },
  ],
  "situ-cileunca": [
    { alt: "Perahu di Situ Cileunca saat langit jingga.", oleh: "Ilham jayakesuma", lisensi: "CC BY-SA 4.0", id: 117655580 },
    { alt: "Perahu bersandar di tepi Situ Cileunca.", oleh: "kharistama", lisensi: "CC BY 3.0", id: 38327044 },
  ],
  "situ-cisanti": [
    { alt: "Air hijau jernih Situ Cisanti di antara pohon.", oleh: "Ilham jayakesuma", lisensi: "CC BY-SA 4.0", id: 117655653 },
    { alt: "Situ Cisanti yang teduh dan tenang.", oleh: "Awsd24", lisensi: "CC BY-SA 4.0", id: 79200882 },
  ],
  "situ-patenggang": [
    { alt: "Perahu di tengah Situ Patenggang.", oleh: "Tanobel", lisensi: "CC BY-SA 4.0", id: 86797718 },
    { alt: "Perahu warna-warni di tepi Situ Patenggang.", oleh: "Crisco 1492", lisensi: "CC BY-SA 4.0", id: 35051217 },
    { alt: "Tenda penginapan di antara kebun teh Situ Patenggang.", oleh: "Cep Budhi Darma", lisensi: "CC BY-SA 4.0", id: 78686083 },
  ],
  "kebun-teh-rancabali": [
    { alt: "Barisan teh melingkari batu besar di Rancabali.", oleh: "Felicia Tejo", lisensi: "CC BY-SA 4.0", id: 60061167 },
    { alt: "Kebun Teh Rancabali dalam cahaya pagi keemasan.", oleh: "Iqbalfauzn", lisensi: "CC BY-SA 4.0", id: 59584371 },
    { alt: "Bukit teh Rancabali di bawah langit biru.", oleh: "Felicia Tejo", lisensi: "CC BY-SA 4.0", id: 60061165 },
  ],
  "ranca-upas": [
    { alt: "Siluet rusa bertanduk saat matahari terbit di Ranca Upas.", oleh: "Nursa Sherli Yoanita", lisensi: "CC BY-SA 4.0", id: 79373295 },
    { alt: "Padang rumput Ranca Upas di kaki bukit.", oleh: "Reizka Dwidianto", lisensi: "CC BY-SA 4.0", id: 60533668 },
    { alt: "Rusa berjemur di Ranca Upas.", oleh: "Gilang Nzoom", lisensi: "CC BY-SA 4.0", id: 89960139 },
  ],
  "kawah-rengganis": [
    { alt: "Kolam air panas dan tebing Kawah Rengganis.", oleh: "Ilham jayakesuma", lisensi: "CC BY-SA 4.0", id: 117637004 },
    { alt: "Kawah Rengganis di lembah hutan.", oleh: "Yudi Zakaria", lisensi: "CC BY-SA 4.0", id: 90203050 },
  ],
  "kawah-putih": [
    { alt: "Kawah Putih berwarna toska dari udara.", oleh: "Galeri ega", lisensi: "CC BY-SA 4.0", id: 169673387 },
    { alt: "Pohon kering di tengah air Kawah Putih.", oleh: "Glasreifen", lisensi: "CC BY-SA 4.0", id: 48790830 },
    { alt: "Ranting pohon di tepi danau Kawah Putih.", oleh: "Iban.sakuragi", lisensi: "CC BY-SA 4.0", id: 78713612 },
  ],
  "gunung-papandayan": [
    { alt: "Pendaki melewati Kawah Mas Gunung Papandayan.", oleh: "Hugo Rio Aditya", lisensi: "CC BY-SA 4.0", id: 60439591 },
    { alt: "Uap belerang mengepul dari kawah Papandayan.", oleh: "Eko Raharjo", lisensi: "CC BY-SA 4.0", id: 60341703 },
    { alt: "Padang rumput Tegal Panjang di Gunung Papandayan.", oleh: "Hugo Rio Aditya", lisensi: "CC BY-SA 4.0", id: 60439595 },
  ],
  "taman-bunga-nusantara": [
    { alt: "Hamparan bunga kuning di Taman Bunga Nusantara.", oleh: "brigitta", lisensi: "CC BY-SA 4.0", id: 59984531 },
    { alt: "Kolam teratai merah muda di Taman Bunga Nusantara.", oleh: "A2613", lisensi: "CC BY-SA 4.0", id: 161337738 },
    { alt: "Bunga dahlia merah muda di Taman Bunga Nusantara.", oleh: "Raflinoer32", lisensi: "CC BY-SA 4.0", id: 159607241 },
  ],
  "gunung-parang": [
    { alt: "Tebing batu Gunung Parang yang menjulang.", oleh: "Ivan kurnia07", lisensi: "CC BY-SA 4.0", id: 55012334 },
    { alt: "Pemanjat via ferrata di dinding Gunung Parang.", oleh: "Ocyid", lisensi: "CC BY-SA 4.0", id: 59840158 },
    { alt: "Waduk Jatiluhur dilihat dari Gunung Parang.", oleh: "Ocyid", lisensi: "CC BY-SA 4.0", id: 59840150 },
  ],
  "curug-nangka": [
    { alt: "Aliran Curug Nangka di dinding batu.", oleh: "SulthanRA", lisensi: "CC BY-SA 4.0", id: 60057113 },
    { alt: "Curug Kawung di kawasan Curug Nangka.", oleh: "SulthanRA", lisensi: "CC BY-SA 4.0", id: 60057114 },
    { alt: "Sungai berbatu di jalan menuju Curug Nangka.", oleh: "Muhammad Malik Ali", lisensi: "CC BY-SA 4.0", id: 90820589 },
  ],
  "curug-sawer": [
    { alt: "Curug Sawer jatuh ke kolam di tengah hutan.", oleh: "Afrogindahood", lisensi: "CC BY-SA 4.0", id: 116232468 },
    { alt: "Curug Sawer di tebing hijau yang tersinar matahari.", oleh: "Muhammad Syahroyni", lisensi: "CC BY-SA 4.0", id: 78735805 },
  ],
  "kebun-teh-gunung-mas": [
    { alt: "Paralayang mendarat di Gunung Mas, Puncak.", oleh: "Emille Ilmansyah from Jakarta, Indonesia", lisensi: "CC BY-SA 2.0", id: 72882250 },
  ],
  "telaga-warna": [
    { alt: "Pohon miring di tepi air hijau Telaga Warna.", oleh: "Aavisena", lisensi: "CC BY-SA 4.0", id: 170726407 },
    { alt: "Rakit di tepi Telaga Warna.", oleh: "Rizky derian", lisensi: "CC BY-SA 4.0", id: 60336797 },
    { alt: "Bunga teratai di Telaga Warna.", oleh: "Aavisena", lisensi: "CC BY-SA 4.0", id: 170726402 },
  ],
  "suryakencana": [
    { alt: "Pendaki berjalan di padang Alun-Alun Suryakencana.", oleh: "Pompyjunus", lisensi: "CC BY-SA 4.0", id: 105167451 },
    { alt: "Bunga edelweis di Gunung Gede.", oleh: "M Sandi Abdul Aziz", lisensi: "CC BY-SA 4.0", id: 90597707 },
  ],
  "curug-omas": [
    { alt: "Curug Omas di balik tebing hijau dari kejauhan.", oleh: "Raflinoer32", lisensi: "CC BY-SA 4.0", id: 165056780 },
  ],
  "jembatan-situ-gunung": [
    { alt: "Danau Situ Gunung yang berkabut, dekat jembatan gantung.", oleh: "Kerildoank", lisensi: "CC BY-SA 4.0", id: 59618079 },
  ],
  "gunung-merapi": [
    { alt: "Gunung Merapi terlihat dari sela batang pohon pinus.", oleh: "Nekomong", lisensi: "CC BY-SA 4.0", id: 59586425 },
  ],
  "hutan-pinus-mangunan": [
    { alt: "Pucuk pohon pinus Mangunan dilihat dari bawah.", oleh: "4ulia", lisensi: "CC BY-SA 4.0", id: 60461150 },
    { alt: "Jalan setapak tanah merah di hutan pinus Dlingo.", oleh: "Elvinamonica", lisensi: "CC BY-SA 4.0", id: 60482388 },
  ],
  "kebun-buah-mangunan": [
    { alt: "Pengunjung di pagar pandang menghadap perbukitan hijau.", oleh: "Nerissa Lyra", lisensi: "CC BY-SA 4.0", id: 173764323 },
  ],
  "parangtritis": [
    { alt: "Ombak panjang Parangtritis dilihat dari atas bukit.", oleh: "Jones Averino", lisensi: "CC BY-SA 4.0", id: 60331871 },
  ],
  "gumuk-pasir": [
    { alt: "Pengunjung di tengah bukit pasir Parangkusumo.", oleh: "Elvinamonica", lisensi: "CC BY-SA 4.0", id: 60482407 },
  ],
  "pantai-indrayanti": [
    { alt: "Pantai Indrayanti dari samping menara penjaga.", oleh: "PaPa PaPaRoony", lisensi: "CC BY-SA 4.0", id: 48367289 },
    { alt: "Payung warna-warni berjejer di pasir Pantai Indrayanti.", oleh: "Candra Krisjayanti", lisensi: "CC BY-SA 4.0", id: 77910623 },
  ],
  "pantai-timang": [
    { alt: "Tiang dan kabel gondola Pantai Timang di atas ombak.", oleh: "Gajahsolo", lisensi: "CC BY-SA 4.0", id: 107043130 },
  ],
  "nglanggeran": [
    { alt: "Matahari terbenam terpantul di Embung Nglanggeran.", oleh: "Nung29", lisensi: "CC BY-SA 4.0", id: 59915061 },
    { alt: "Batu besar Nglanggeran di atas lembah saat senja.", oleh: "JV06Nofi Andari", lisensi: "CC BY-SA 3.0", id: 22889156 },
  ],
  "goa-jomblang": [
    { alt: "Orang berdiri di atas batu besar yang kena cahaya di dalam Goa Jomblang.", oleh: "Arie Basuki", lisensi: "CC BY-SA 4.0", id: 106076656 },
    { alt: "Mulut Goa Jomblang yang penuh tumbuhan hijau.", oleh: "Ranahpersada", lisensi: "CC BY-SA 4.0", id: 79107483 },
  ],
  "sikunir": [
    { alt: "Matahari terbit di atas awan, dilihat dari puncak Sikunir.", oleh: "Gomboto", lisensi: "CC BY 4.0", id: 171045813 },
  ],
  "telaga-warna-dieng": [
    { alt: "Telaga Warna di antara hutan Dieng.", oleh: "Haridi123", lisensi: "CC BY-SA 4.0", id: 118504421 },
    { alt: "Air hijau muda Telaga Warna dari tepinya.", oleh: "Jendul", lisensi: "CC BY-SA 4.0", id: 60318321 },
  ],
  "kawah-sikidang": [
    { alt: "Tanah kapur putih dan asap Kawah Sikidang.", oleh: "Arabsalam", lisensi: "CC BY-SA 4.0", id: 50060212 },
  ],
  "gunung-prau": [
    { alt: "Padang rumput hijau di puncak Gunung Prau.", oleh: "Ymushaffa", lisensi: "CC BY-SA 4.0", id: 105524385 },
    { alt: "Pendaki memandang Sindoro dari puncak Gunung Prau.", oleh: "Majid Al Abdu", lisensi: "CC BY-SA 4.0", id: 117571443 },
  ],
  "telaga-menjer": [
    { alt: "Perahu bersandar di tepi Telaga Menjer.", oleh: "Dare2Leap", lisensi: "CC BY-SA 4.0", id: 170429469 },
  ],
  "rawa-pening": [
    { alt: "Perahu di antara tumbuhan air Rawa Pening saat berkabut.", oleh: "Andra", lisensi: "CC BY-SA 4.0", id: 59607804 },
  ],
  "karimunjawa": [
    { alt: "Orang berenang di laut Karimunjawa, separuh di bawah air.", oleh: "patargogo", lisensi: "CC BY 3.0", id: 54624027 },
  ],
  "gunung-merbabu": [
    { alt: "Gunung Merbabu di balik kabut pagi.", oleh: "Yohanes defri", lisensi: "CC BY-SA 4.0", id: 79270716 },
  ],
  "gunung-bromo": [
    { alt: "Kawah Bromo mengepul di atas lautan kabut pagi.", oleh: "Kars Alfrink", lisensi: "CC BY 2.0", id: 171639872 },
    { alt: "Jalan setapak di bibir kaldera Bromo.", oleh: "Ake Widyastomo Putro", lisensi: "CC BY-SA 4.0", id: 132148736 },
  ],
  "ranu-kumbolo": [
    { alt: "Tenda warna-warni memenuhi tepi Ranu Kumbolo di pagi berkabut.", oleh: "Herdik.herlambang", lisensi: "CC BY-SA 4.0", id: 60445239 },
    { alt: "Pagi berkabut keemasan di Ranu Kumbolo.", oleh: "Tuwuh", lisensi: "CC BY-SA 4.0", id: 59567505 },
  ],
  "tumpak-sewu": [
    { alt: "Puluhan aliran air Tumpak Sewu dilihat dari atas.", oleh: "HarfiBimantara", lisensi: "CC BY-SA 4.0", id: 106146815 },
    { alt: "Tumpak Sewu dilihat dari dasar ngarai.", oleh: "Mcbobgorge", lisensi: "CC0", id: 203108323 },
  ],
  "balekambang": [
    { alt: "Pantai Balekambang yang lebar dengan pengunjung di pasirnya.", oleh: "ci pung", lisensi: "CC BY-SA 3.0", id: 57121255 },
  ],
  "madakaripura": [
    { alt: "Tirai air Madakaripura disinari cahaya dari atas.", oleh: "Christography82", lisensi: "CC BY-SA 4.0", id: 59523100 },
  ],
  "gunung-banyak": [
    { alt: "Tempat foto berbentuk sayap di Gunung Banyak.", oleh: "Prayitno", lisensi: "CC BY 2.0", id: 75354788 },
  ],
  "ranu-regulo": [
    { alt: "Matahari pagi menembus pohon di tepi Ranu Regulo yang berkabut.", oleh: "Rizki Farrakhan", lisensi: "CC BY-SA 4.0", id: 90507633 },
    { alt: "Hutan terpantul di air Ranu Regulo.", oleh: "Apryaje", lisensi: "CC BY-SA 4.0", id: 59881965 },
  ],
  "kebun-teh-wonosari": [
    { alt: "Pohon-pohon tinggi di kebun teh Wonosari saat berkabut.", oleh: "Fishynila", lisensi: "CC BY 4.0", id: 178931261 },
  ],
  "kawah-ijen": [
    { alt: "Asap dan batu belerang di dasar Kawah Ijen.", oleh: "Oakenchips", lisensi: "CC BY-SA 4.0", id: 42026461 },
    { alt: "Punggungan tandus di bibir Kawah Ijen.", oleh: "Prianto Puji Anggriawan", lisensi: "CC BY-SA 3.0", id: 72804948 },
  ],
  "baluran": [
    { alt: "Matahari terbenam di balik Gunung Baluran.", oleh: "Candra Firmansyah", lisensi: "CC BY-SA 4.0", id: 59926988 },
    { alt: "Satu pohon di tengah savana Bekol.", oleh: "Hurin saputri", lisensi: "CC BY-SA 4.0", id: 174800807 },
  ],
  "pantai-bama": [
    { alt: "Pantai Bama yang landai dengan bakau di kejauhan.", oleh: "Pinerineks", lisensi: "CC BY-SA 4.0", id: 91226891 },
  ],
  "pulau-merah": [
    { alt: "Bukit Pulau Merah terpantul di pasir basah.", oleh: "Triy Purnama", lisensi: "CC BY-SA 4.0", id: 59640359 },
    { alt: "Pantai Pulau Merah yang landai di bawah langit biru.", oleh: "Ulumarifah", lisensi: "CC BY-SA 4.0", id: 128392447 },
  ],
  "teluk-hijau": [
    { alt: "Pasir putih dan batu di Teluk Hijau, dengan papan petunjuk.", oleh: "Abdurrozaqf", lisensi: "CC BY-SA 4.0", id: 59689416 },
    { alt: "Laut Teluk Hijau dari sela pepohonan.", oleh: "Jeremyyohanes2", lisensi: "CC BY-SA 4.0", id: 89868813 },
  ],
  "sadengan": [
    { alt: "Banteng jantan dari dekat di Alas Purwo.", oleh: "Buyung Sukananda", lisensi: "CC BY-SA 4.0", id: 90847610 },
    { alt: "Padang savana Sadengan di tepi hutan.", oleh: "Winsonchu95", lisensi: "CC BY-SA 4.0", id: 118211050 },
  ],
  "de-djawatan": [
    { alt: "Batang trembesi melengkung di hutan De Djawatan.", oleh: "Jeremyyohanes2", lisensi: "CC BY-SA 4.0", id: 89869004 },
    { alt: "Rumah pohon di dahan trembesi De Djawatan.", oleh: "Jeremyyohanes2", lisensi: "CC BY-SA 4.0", id: 89869008 },
  ],
  "danau-toba": [
    { alt: "Matahari terbenam di Danau Toba dari sela pohon pinus.", oleh: "Lattecupoftea", lisensi: "CC BY 4.0", id: 151004154 },
  ],
  "samosir": [
    { alt: "Batu besar di tepi Danau Toba, Samosir.", oleh: "Naomi Pardede", lisensi: "CC BY-SA 4.0", id: 59549228 },
    { alt: "Pusuk Buhit terlihat dari pantai danau.", oleh: "Wardi sagala", lisensi: "CC BY-SA 4.0", id: 51870408 },
  ],
  "sipisopiso": [
    { alt: "Lembah hijau menuju Air Terjun Sipiso-piso.", oleh: "Nugraha", lisensi: "CC BY-SA 4.0", id: 118508646 },
    { alt: "Air Terjun Sipiso-piso dilihat dari gardu pandang.", oleh: "Airil anuar", lisensi: "CC BY-SA 3.0", id: 28521847 },
  ],
  "gunung-sibayak": [
    { alt: "Gunung Sibayak dilihat dari kakinya.", oleh: "swifant", lisensi: "CC BY-SA 2.0", id: 67191677 },
  ],
  "gunung-sinabung": [
    { alt: "Gunung Sinabung mengeluarkan asap saat fajar.", oleh: "Arteri Project", lisensi: "CC BY-SA 4.0", id: 78603196 },
    { alt: "Jalan desa lurus menuju Gunung Sinabung.", oleh: "DNO7", lisensi: "CC BY-SA 4.0", id: 124609916 },
  ],
  "bukit-lawang": [
    { alt: "Penginapan di tepi sungai Bukit Lawang, dilihat dari sela pohon.", oleh: "Zslavc", lisensi: "CC BY-SA 4.0", id: 36827106 },
  ],
  "tangkahan": [
    { alt: "Gajah sumatra di padang rumput Tangkahan.", oleh: "kusuma wijaya", lisensi: "CC BY-SA 4.0", id: 100552310 },
    { alt: "Sungai tenang di tengah hutan Tangkahan.", oleh: "Andreiromario", lisensi: "CC BY-SA 4.0", id: 90827843 },
  ],
  "efrata": [
    { alt: "Jalan masuk ke Air Terjun Efrata.", oleh: "IHLubis", lisensi: "CC BY-SA 4.0", id: 155148110 },
  ],
  "danau-maninjau": [
    { alt: "Danau Maninjau dilihat dari hutan di atasnya.", oleh: "Wahyudi Muharman", lisensi: "CC BY-SA 4.0", id: 90077077 },
  ],
  "danau-singkarak": [
    { alt: "Danau Singkarak yang tenang dilihat dari bukit.", oleh: "Andrika_Dwi_Nanda", lisensi: "CC BY-SA 3.0", id: 72743867 },
    { alt: "Awan dan pegunungan di atas Danau Singkarak.", oleh: "Firzafp", lisensi: "CC BY-SA 4.0", id: 96248137 },
  ],
  "lembah-harau": [
    { alt: "Orang berjalan di pematang sawah menuju tebing Harau.", oleh: "patargogo", lisensi: "CC BY 3.0", id: 54624080 },
    { alt: "Dinding batu merah Harau yang tegak lurus.", oleh: "Viola Oktiandari", lisensi: "CC BY-SA 4.0", id: 79190716 },
  ],
  "lembah-anai": [
    { alt: "Jembatan kereta di atas sungai Lembah Anai.", oleh: "Frank Stamford from Australia", lisensi: "CC BY 2.0", id: 163610508 },
  ],
  "ngarai-sianok": [
    { alt: "Gunung dan lembah hijau dilihat dari Ngarai Sianok.", oleh: "Indonesiagood", lisensi: "CC BY 3.0", id: 138215478 },
  ],
  "danau-diatas": [
    { alt: "Perkampungan di tepi Danau Diatas.", oleh: "Naila Fathinah", lisensi: "CC BY-SA 4.0", id: 198331539 },
    { alt: "Danau Diatas di Alahan Panjang saat berawan.", oleh: "Adhmi", lisensi: "CC BY-SA 4.0", id: 132138206 },
  ],
  "pulau-pasumpahan": [
    { alt: "Pulau Pasumpahan dari udara, dengan air toska di sekelilingnya.", oleh: "NOVA BARUS", lisensi: "CC BY-SA 4.0", id: 78604022 },
  ],
  "pantai-air-manis": [
    { alt: "Peselancar berjalan di Pantai Air Manis saat sore.", oleh: "Theanann", lisensi: "CC BY-SA 4.0", id: 197211293 },
    { alt: "Senja di Pantai Air Manis dilihat dari bukit.", oleh: "Rhmtdns", lisensi: "CC BY-SA 4.0", id: 119456357 },
  ],
  "mandeh": [
    { alt: "Hutan bakau di Mandeh.", oleh: "Muhamad Izzul Fiqih", lisensi: "CC BY-SA 4.0", id: 118284373 },
  ],
  "teh-kayu-aro": [
    { alt: "Jalan kecil di tengah kebun teh Kayu Aro.", oleh: "Ardi Ryan Dirza", lisensi: "CC BY-SA 4.0", id: 90833335 },
    { alt: "Pucuk teh Kayu Aro dengan Gunung Kerinci samar di kejauhan.", oleh: "Zhilal Darma", lisensi: "CC BY-SA 4.0", id: 75677159 },
  ],
  "tanjung-tinggi": [
    { alt: "Batu-batu besar di laut toska Tanjung Tinggi.", oleh: "Raflinoer32", lisensi: "CC BY-SA 4.0", id: 141671305 },
    { alt: "Pohon tua di antara batu granit Tanjung Tinggi.", oleh: "Ayufib", lisensi: "CC BY-SA 4.0", id: 59483956 },
  ],
  "pulau-lengkuas": [
    { alt: "Perahu berjejer di tepi pasir Pulau Lengkuas, dilihat dari mercusuar.", oleh: "Haryanti", lisensi: "CC BY-SA 4.0", id: 59522151 },
    { alt: "Laut bening Belitung dilihat dari mercusuar Lengkuas.", oleh: "Christine Anggeline", lisensi: "CC BY-SA 4.0", id: 59535956 },
  ],
  "tanjung-kelayang": [
    { alt: "Perahu wisata berjejer di Tanjung Kelayang.", oleh: "Raflinoer32", lisensi: "CC BY-SA 4.0", id: 141669759 },
    { alt: "Pulau batu di seberang Pantai Tanjung Kelayang.", oleh: "Raflinoer32", lisensi: "CC BY-SA 4.0", id: 141670631 },
  ],
  "danau-kaolin": [
    { alt: "Danau Kaolin di sore hari.", oleh: "Paninalone", lisensi: "CC BY-SA 4.0", id: 78856720 },
  ],
  "derawan": [
    { alt: "Senja di pantai Pulau Derawan dengan pohon kelapa.", oleh: "Riza Nugraha from Utrecht, The Netherlands", lisensi: "CC BY 2.0", id: 10591072 },
  ],
  "maratua": [
    { alt: "Pantai pasir putih Pulau Maratua di bawah langit mendung.", oleh: "Deffy Kuswanto", lisensi: "CC BY-SA 4.0", id: 59481289 },
  ],
  "kakaban": [
    { alt: "Pohon kelapa di tepi laguna Pulau Kakaban.", oleh: "Edelweiss blogger", lisensi: "CC BY 4.0", id: 192128274 },
  ],
  "labuan-cermin": [
    { alt: "Air bening Labuan Cermin dari jembatan kayu.", oleh: "EvanTech10", lisensi: "CC BY-SA 4.0", id: 202138675 },
    { alt: "Jembatan kayu di pintu masuk Labuan Cermin.", oleh: "EvanTech10", lisensi: "CC BY-SA 4.0", id: 202138676 },
  ],
  "gunung-batur": [
    { alt: "Dinding kawah Gunung Batur yang hijau.", oleh: "Arabsalam", lisensi: "CC BY-SA 3.0", id: 26509988 },
  ],
  "gunung-agung": [
    { alt: "Puncak Gunung Agung dikelilingi awan.", oleh: "Tiket2", lisensi: "CC BY 2.0", id: 85714721 },
  ],
  "danau-beratan": [
    { alt: "Pura dan perahu di tepi Danau Beratan yang berkabut.", oleh: "Anandajoti", lisensi: "CC BY-SA 4.0", id: 146639855 },
  ],
  "danau-tamblingan": [
    { alt: "Perahu kayu di Danau Tamblingan di samping hutan.", oleh: "Stefan Fussan", lisensi: "CC BY-SA 3.0", id: 139358083 },
    { alt: "Bima sakti di langit malam Danau Tamblingan.", oleh: "Zexsen Xie", lisensi: "CC BY 2.0", id: 170668105 },
  ],
  "jatiluwih": [
    { alt: "Undakan sawah Jatiluwih dengan pondok kecil.", oleh: "Jorge Franganillo", lisensi: "CC BY 2.0", id: 93681255 },
    { alt: "Jalan setapak di tengah sawah Jatiluwih.", oleh: "Paxson Woelber", lisensi: "CC BY-SA 4.0", id: 36533895 },
  ],
  "tegalalang": [
    { alt: "Petak sawah Tegallalang di lereng lembah.", oleh: "Philip Nalangan", lisensi: "CC BY 4.0", id: 147560729 },
    { alt: "Gubuk di atas sawah bertingkat Tegallalang.", oleh: "Philip Nalangan", lisensi: "CC BY 4.0", id: 147560727 },
  ],
  "tegenungan": [
    { alt: "Air Terjun Tegenungan dari samping, mengalir di antara batu.", oleh: "Magul", lisensi: "CC BY-SA 4.0", id: 61951404 },
    { alt: "Lembah hutan lebat dengan Air Terjun Tegenungan di kejauhan.", oleh: "Lasthib", lisensi: "CC BY-SA 4.0", id: 52488005 },
  ],
  "kelingking": [
    { alt: "Ombak putih di teluk bawah tebing Kelingking.", oleh: "Matahari sol", lisensi: "CC BY-SA 4.0", id: 60352014 },
  ],
  "nusa-lembongan": [
    { alt: "Kolam karang alami diterpa ombak di Nusa Lembongan.", oleh: "Tomasz Baranowski from Lelystad, Holland", lisensi: "CC BY 2.0", id: 83503439 },
    { alt: "Air biru muda Blue Lagoon di antara tebing.", oleh: "AkbarWilliams", lisensi: "CC BY-SA 4.0", id: 59550636 },
  ],
  "padang-padang": [
    { alt: "Laut toska Padang Padang dilihat dari atas tebing.", oleh: "TMFalkner", lisensi: "CC BY-SA 4.0", id: 79127955 },
    { alt: "Pengunjung berjemur di Pantai Padang Padang.", oleh: "Rantemario", lisensi: "CC BY-SA 4.0", id: 49622253 },
  ],
  "gunung-rinjani": [
    { alt: "Puncak Rinjani yang berbatu merah di atas awan.", oleh: "Petter Lindgren", lisensi: "CC BY-SA 3.0", id: 24402669 },
    { alt: "Gunung Rinjani terlihat dari seberang laut.", oleh: "Felix Dance", lisensi: "CC BY 2.0", id: 113588251 },
  ],
  "segara-anak": [
    { alt: "Danau Segara Anak dilihat dari puncak Rinjani.", oleh: "Suryasriyama", lisensi: "CC BY-SA 4.0", id: 90794229 },
    { alt: "Punggungan kaldera Rinjani di atas Danau Segara Anak.", oleh: "Nuctuslasheca", lisensi: "CC BY-SA 4.0", id: 59924832 },
  ],
  "tiu-kelep": [
    { alt: "Tirai air Tiu Kelep dari dekat.", oleh: "JVan", lisensi: "CC BY-SA 3.0", id: 23280923 },
    { alt: "Air Terjun Tiu Kelep dari atas pepohonan.", oleh: "Yon illahi", lisensi: "CC BY-SA 4.0", id: 60506063 },
  ],
  "gili-trawangan": [
    { alt: "Gerobak kuda di kebun kelapa Gili Trawangan.", oleh: "Wokshots", lisensi: "CC BY-SA 4.0", id: 50234148 },
  ],
  "gili-air": [
    { alt: "Perahu di sisi timur Gili Air dengan pegunungan Lombok di seberang.", oleh: "Laurent Bigué", lisensi: "CC BY-SA 3.0", id: 34417410 },
    { alt: "Pantai Gili Air yang sepi di bawah langit biru.", oleh: "Felix Dance", lisensi: "CC BY 2.0", id: 113588232 },
  ],
  "gili-meno": [
    { alt: "Pasir putih Gili Meno di bawah awan gelap.", oleh: "Vyacheslav Argenberg", lisensi: "CC BY 4.0", id: 152522107 },
  ],
  "tanjung-aan": [
    { alt: "Pasir putih dan laut biru Pantai Tanjung Aan.", oleh: "Suryanata budi", lisensi: "CC BY-SA 4.0", id: 60432230 },
    { alt: "Perahu nelayan bersandar di Pantai Tanjung Aan.", oleh: "Putrinabilagh", lisensi: "CC BY-SA 4.0", id: 73680470 },
  ],
  "selong-belanak": [
    { alt: "Matahari terbenam di balik bukit Selong Belanak.", oleh: "Cath1406", lisensi: "CC BY-SA 4.0", id: 60534118 },
  ],
  "bukit-merese": [
    { alt: "Teluk di balik pepohonan, dilihat dari Merese.", oleh: "Pradnyanandana", lisensi: "CC BY-SA 4.0", id: 78881082 },
  ],
  "sembalun": [
    { alt: "Jalan berkelok ke Sembalun di samping bukit hijau.", oleh: "Chafidwahyu", lisensi: "CC BY-SA 4.0", id: 90827974 },
    { alt: "Punggungan Plawangan Sembalun di jalur Rinjani.", oleh: "Chafidwahyu", lisensi: "CC BY-SA 4.0", id: 90827133 },
  ],
  "pulau-padar": [
    { alt: "Teluk melengkung dan bukit savana Pulau Padar.", oleh: "Jefri Yunikson Beeh", lisensi: "CC BY-SA 4.0", id: 89702198 },
  ],
  "pulau-komodo": [
    { alt: "Nelayan di perahu cadik dekat Pulau Komodo.", oleh: "Michael Day", lisensi: "CC BY 2.0", id: 24689852 },
  ],
  "pulau-rinca": [
    { alt: "Bukit hijau Pulau Rinca dilihat dari laut.", oleh: "Felix Dance", lisensi: "CC BY 2.0", id: 113588489 },
  ],
  "pantai-pink": [
    { alt: "Garis pantai merah muda Pulau Padar dilihat dari atas.", oleh: "Devagonal", lisensi: "CC BY-SA 4.0", id: 105247326 },
    { alt: "Kapal berjejer di pantai merah muda Pulau Padar.", oleh: "Jakub Hałun", lisensi: "CC BY 4.0", id: 176129844 },
  ],
  "pulau-kanawa": [
    { alt: "Dermaga kayu di atas air bening Pulau Kanawa.", oleh: "Jordy Meow", lisensi: "CC BY 3.0", id: 13152912 },
    { alt: "Air toska di samping dermaga Pulau Kanawa.", oleh: "Stepgun", lisensi: "CC BY-SA 4.0", id: 60536104 },
  ],
  "pulau-kelor-bajo": [
    { alt: "Laut biru dan pulau berbukit dilihat dari Pulau Kelor.", oleh: "AuroZephyr", lisensi: "CC BY-SA 4.0", id: 196561724 },
  ],
  "wae-rebo": [
    { alt: "Kampung Wae Rebo di pagi hari, dikelilingi hutan pegunungan.", oleh: "Wayan Yatika", lisensi: "CC BY-SA 4.0", id: 108227865 },
    { alt: "Kampung Wae Rebo saat langit senja.", oleh: "Wayan Yatika", lisensi: "CC BY-SA 4.0", id: 110703014 },
  ],
  "rammang-rammang": [
    { alt: "Perahu di sungai di depan hutan batu Rammang-Rammang.", oleh: "rahmatrahimnur", lisensi: "CC BY-SA 4.0", id: 90833126 },
    { alt: "Pohon di tengah sawah Rammang-Rammang.", oleh: "Chafidwahyu", lisensi: "CC BY-SA 4.0", id: 90656980 },
  ],
  "bantimurung": [
    { alt: "Air Terjun Bantimurung dari bawah pepohonan rindang.", oleh: "rahmatrahimnur", lisensi: "CC BY-SA 4.0", id: 90833125 },
    { alt: "Air mengalir di batu licin Bantimurung.", oleh: "Yuswimar makki", lisensi: "CC BY-SA 4.0", id: 60203933 },
  ],
  "malino": [
    { alt: "Air terjun di hutan hijau dekat Malino.", oleh: "Irfak", lisensi: "CC BY-SA 4.0", id: 59606329 },
  ],
  "tanjung-bira": [
    { alt: "Pasir halus Tanjung Bira di bawah tebing karang.", oleh: "Midori", lisensi: "CC BY 3.0", id: 19926563 },
    { alt: "Perahu di Tanjung Bira saat matahari terbenam.", oleh: "Muhammad Imam Adly", lisensi: "CC BY-SA 4.0", id: 74012820 },
  ],
  "bunaken": [
    { alt: "Akar bakau di pesisir Pulau Bunaken saat surut.", oleh: "(WT-shared) Jpatokal at wts wikivoyage", lisensi: "CC BY-SA 3.0", id: 22933664 },
    { alt: "Pulau gunung di lepas pantai Manado saat senja.", oleh: "Pavel Kirillov from St.Petersburg, Russia", lisensi: "CC BY-SA 2.0", id: 46853576 },
  ],
  "siladen": [
    { alt: "Pondok kayu di antara pohon Pulau Siladen.", oleh: "Fabio Achilli from Milano, Italy", lisensi: "CC BY 2.0", id: 109959548 },
  ],
  "gunung-lokon": [
    { alt: "Gunung Lokon di atas permukiman Tomohon.", oleh: "Rian Tatuwo", lisensi: "CC BY-SA 4.0", id: 72958670 },
    { alt: "Asap tebal dari kawah Gunung Lokon.", oleh: "Henrik Ishihara", lisensi: "CC BY-SA 3.0", id: 15782985 },
  ],
  "danau-tondano": [
    { alt: "Awan di atas Danau Tondano yang tenang.", oleh: "WhiteducksIG", lisensi: "CC BY-SA 4.0", id: 60151702 },
    { alt: "Danau Tondano di pagi yang berawan.", oleh: "Tanti Ruwani", lisensi: "CC BY 2.0", id: 32331788 },
  ],
  "danau-linow": [
    { alt: "Danau Linow dikelilingi bukit dan pohon pinus.", oleh: "Juxlos", lisensi: "CC BY-SA 4.0", id: 97839814 },
  ],
  "tangkoko": [
    { alt: "Tarsius di batang pohon besar Tangkoko.", oleh: "Sakurai Midori", lisensi: "CC BY-SA 3.0", id: 4868881 },
  ],
  "gunung-mahawu": [
    { alt: "Asap tipis di kawah Gunung Mahawu.", oleh: "WhiteducksIG", lisensi: "CC BY-SA 4.0", id: 60071372 },
    { alt: "Dasar kawah Gunung Mahawu dengan genangan air.", oleh: "Jacob Mojiwat", lisensi: "CC BY 2.0", id: 67244017 },
  ],
  "wayag": [
    { alt: "Laguna biru Wayag dilihat dari puncak bukit.", oleh: "Tjetjep Rustandi", lisensi: "CC BY 3.0", id: 72660654 },
    { alt: "Pulau batu di teluk Wayag yang tenang.", oleh: "Elias Levy", lisensi: "CC BY 2.0", id: 40577159 },
  ],
  "piaynemo": [
    { alt: "Laguna Piaynemo dilihat dari puncak tangga.", oleh: "peter harris", lisensi: "CC0", id: 139458226 },
    { alt: "Pulau-pulau kecil Piaynemo di bawah langit berawan.", oleh: "Irma Ade", lisensi: "CC BY-SA 4.0", id: 89694591 },
  ],
  "arborek": [
    { alt: "Gerbang desa Arborek di antara pohon kelapa.", oleh: "Anazlombu", lisensi: "CC BY-SA 4.0", id: 60539824 },
  ],
  "misool": [
    { alt: "Rumah di atas air di Kampung Fafanlap, Misool.", oleh: "Lefaan", lisensi: "CC BY-SA 4.0", id: 73032350 },
    { alt: "Kipas laut di karang Misool.", oleh: "Rizalubun", lisensi: "CC BY-SA 4.0", id: 89773607 },
  ],
};
