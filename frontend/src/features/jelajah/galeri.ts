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
};
