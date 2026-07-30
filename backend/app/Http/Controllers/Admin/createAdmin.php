<?php

namespace App\Http\Controllers\Admin;

use ZipArchive;
use App\Models\PDF;
use App\Models\Maps;
use App\Models\Karir;
use App\Models\Layer;
use App\Models\Alamat;
use App\Models\Bisnis;
use App\Models\Galeri;
use App\Models\Kontak;
use App\Models\Sosial;
use App\Models\Weather;
use App\Models\Youtube;
use App\Models\Carousel;
use App\Models\Instagram;
use App\Models\Lingkungan;
use App\Models\TataKelola;
use Illuminate\Support\Str;
use Illuminate\Http\Request;
use App\Models\BeritaTerkini;
use App\Models\ImageLingkungan;
use App\Models\DeskripLingkungan;
use App\Http\Controllers\Controller;
use App\Models\Locations;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Validator;

class createAdmin extends Controller
{
    public function createBisnis(Request $request)
    {
        if (Bisnis::exists()) {
            return response()->json([
                'msg' => 'Gagal, data bisnis sudah dibuat dan hanya boleh ada 1 data. Gunakan fungsi update untuk mengubah data.'
            ], 400);
        }
        $request->validate([
            'link_video' => ['required', 'regex:/^(https?\:\/\/)?(www\.youtube\.com|youtu\.?be)\/.+$/'],
            'deskripsi_bisnis_id' => ['required', 'string', 'max:5000'],
            'deskripsi_bisnis_en' => ['nullable', 'string', 'max:5000'],
        ]);
        $bisnis = Bisnis::create([
            'link_video' => $request->link_video,
            'deskripsi_bisnis_id' => $request->deskripsi_bisnis_id,
            'deskripsi_bisnis_en' => $request->deskripsi_bisnis_en,
        ]);

        return response()->json([
            'msg' => 'Berhasil Membuat Data',
            'bisnis' => $bisnis,
        ], 201);
    }

    public function createBerita(Request $request)
    {
        $request->validate([
            'judul_berita_id' => 'required|string|max:255',
            'judul_berita_en' => 'nullable|string|max:255',
            'deskripsi_berita_id' => 'required|string',
            'deskripsi_berita_en' => 'nullable|string',
            'image_berita' => 'required|image|mimes:jpeg,png,jpg,webp|max:2048',
            'location_id' => 'nullable|integer|exists:locations,id',
            'location_name' => 'nullable|string|max:255',
        ]);
        $imageName = null;
        $locationName = null;
        if ($request->filled('location_id')) {
            $location = Locations::find($request->location_id);
            $locationName = $location ? $location->name : null;
        }
        if ($request->hasFile('image_berita')) {
            $file = $request->file('image_berita');
            $extension = $file->getClientOriginalExtension();
            $imageName = time() . '_' . Str::random(10) . '.' . $extension;
            $file->move(public_path('Berita'), $imageName);
        }
        $berita = BeritaTerkini::create([
            'judul_berita_id'     => $request->input('judul_berita_id'),
            'judul_berita_en'     => $request->input('judul_berita_en'),
            'deskripsi_berita_id' => $request->input('deskripsi_berita_id'),
            'deskripsi_berita_en' => $request->input('deskripsi_berita_en'),
            'image_berita'        => $imageName,
            'location_id'         => $request->location_id,
            'location_name'       => $locationName, // Ambil dari query lokasi di BE
        ]);
        return response()->json([
            'message' => 'Berita berhasil disimpan',
            'data' => $berita,
            'image_berita' => 'Berita/' . $imageName,
        ], 201);
    }

    function createDesLing(Request $request)
    {
        $request->validate([
            'deskripsi_halaman_id' => 'string|required',
            'deskripsi_halaman_en' => 'string| nullable',
        ]);

        if (DeskripLingkungan::exists()) {
            return response()->json([
                'msg' => 'Deskripsi sudah ada, tidak bisa menambahkan lagi',
            ], 409);
        }

        $desLing = DeskripLingkungan::create([
            'deskripsi_halaman_id' => $request->deskripsi_halaman_id,
            'deskripsi_halaman_en' => $request->deskripsi_halaman_en
        ]);


        return response()->json([
            'msg' => 'Deskripsi Berhasil di tambahkan',
            'deskripsiLingkungan' => $desLing,
        ], 200);
    }

    public function createImgLing(Request $request)
    {
        $request->validate([
            'image_lingkungan' => 'required|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);
        $imageName = null;
        $imageUrl = null;
        if ($request->hasFile('image_lingkungan')) {
            $file = $request->file('image_lingkungan');
            $extension = $file->getClientOriginalExtension();
            $imageName = time() . '_' . Str::random(10) . '.' . $extension;
            $destinationPath = public_path('Lingkungan');
            $file->move($destinationPath, $imageName);
            $imageUrl = '/Lingkungan/' . $imageName;
        }
        $imgLingkungan = ImageLingkungan::create([
            'image_lingkungan' => $imageName,
        ]);

        return response()->json([
            'msg' => 'Berhasil Menambahkan Data',
            'data' => $imgLingkungan,
            'image_url' => $imageUrl,
        ], 201);
    }

    public function createSosial(Request $request)
    {
        $request->validate([
            'imageSosial' => 'required|image|mimes:jpg,jpeg,png,webp|max:2048',
            'category' => 'required|in:pengembanganMasyarakat,pendidikan,kesehatan,infrastruktur,pemberdayaan'
        ]);
        $imageName = null;
        if ($request->hasFile('imageSosial')) {
            $file = $request->file('imageSosial');
            $extension = $file->getClientOriginalExtension();
            $imageName = time() . '_' . Str::random(10) . '.' . $extension;
            $simpan = public_path('Sosial');
            $file->move($simpan, $imageName);
        }
        $sosial = Sosial::create([
            'category' => $request->category,
            'imageSosial' => $imageName
        ]);
        return response()->json([
            'msg' => 'Berhasil Menambahkan Data',
            'sosial' => $sosial
        ], 201);
    }

    function createInstagram(Request $request)
    {
        $request->validate([
            'linkInstagram' => [
                'required',
                'string',
                'max:255',
                'regex:/^https?:\/\/(www\.)?instagram\.com\/(reel|p|tv)\/[a-zA-Z0-9_-]+(\/)?(\?.*)?$/'
            ]
        ]);
        $instagram = Instagram::create([
            'linkInstagram' => $request->linkInstagram
        ]);
        return response()->json([
            'msg' => 'Berhasil Menambahkann Data',
            'instagram' => $instagram
        ], 200);
    }

    function createYoutube(Request $request)
    {
        $request->validate([
            'linkYoutube' => [
                'required',
                'regex:/^(https?\:\/\/)?(www\.youtube\.com\/(watch\?v=|embed\/)|youtu\.be\/).+$/'
            ]
        ]);
        $youtube = Youtube::create([
            'linkYoutube' => $request->linkYoutube
        ]);
        return response()->json([
            'msg' => 'Berhasil Menambahkan Data',
            'youtube' => $youtube
        ], 200);
    }

    function createPdf(Request $request)
    {
        $request->validate([
            "pdf" => "required|mimes:pdf|max:20480",
            "tahun" => "required|digits:4|integer|min:1900|max:" . date('Y')
        ]);


        $file = $request->file('pdf');
        if ($file) {
            $originalName = $file->getClientOriginalName();
            $storedName = time() . "_" . Str::random(8) . "." . $file->getClientOriginalName();

            $file->move(public_path('pdf'), $storedName);


            $pdfFile = PDF::create([
                'original_name' => $originalName,
                'stored_name' => $storedName,
                'tahun' => $request->tahun
            ]);

            return response()->json([
                "msg" => "Berhasil Mengupload File",
                "pdf" => $pdfFile,
            ], 200);
        }

        return response()->json([
            "msg" => "Gagal Upload File"
        ], 200);
    }

    function createDokumentasi(Request $request)
    {
        $request->validate([
            "foto_galeri" => "required|image|mimes:jpg,jpeg,png,webp|max:10240",
            "deskrip_id" => "required|string|max:255",
            "deskrip_en" => "required|string|max:255"
        ]);


        if ($request->hasFile('foto_galeri')) {
            $imageName = time() . '_' . $request->file('foto_galeri')->getClientOriginalName();
            $simpan = public_path('Galeri');
            $request->file('foto_galeri')->move($simpan, $imageName);
        } else {
            $imageName = null;
        }

        $galeri = Galeri::create([
            "deskrip_id" => $request->deskrip_id,
            "deskrip_en" => $request->deskrip_en,
            "foto_galeri" => $imageName,
        ]);

        return response()->json([
            "galeri" => $galeri
        ], 200);
    }

    function createWeather()
    {
        $weathers = \App\Models\Weather::all();
        $sample_weather = $weathers->first();

        $return_response = [];

        if (now() > $sample_weather->updated_at->addHour()) {
            try {
                foreach ($weathers as $weather) {
                    $response = Http::get('https://api.openweathermap.org/data/2.5/weather', [
                        'id'    => $weather->city_id,
                        'units' => 'metric',
                        'appid' => env("OWM_API_KEY"),
                    ]);

                    if ($response->ok()) {
                        $data = $response->json();

                        $weather->temp         = $data['main']['temp'] ?? $weather->temp;
                        $weather->humidity     = $data['main']['humidity'] ?? $weather->humidity;
                        $weather->wind_speed   = $data['wind']['speed'] ?? $weather->wind_speed;
                        $weather->cloudiness   = $data['clouds']['all'] ?? $weather->cloudiness;

                        if (!empty($data['weather'][0])) {
                            $weather->weather_id   = $data['weather'][0]['id'];
                            $weather->weather_icon = $data['weather'][0]['icon'];
                        } else {
                            $weather->weather_id   = 800;
                            $weather->weather_icon = "01d";
                        }

                        $weather->updated_at = now()->toDateTimeString();
                        $weather->save();
                    }
                    $return_response[] = [
                        "city_id"     => $weather->city_id,
                        "city_name"   => $weather->city_name,
                        "temp"        => $weather->temp,
                        "humidity"    => $weather->humidity,
                        "wind_speed"  => $weather->wind_speed,
                        "cloudiness"  => $weather->cloudiness,
                        "weather_id"  => $weather->weather_id,
                        "weather_icon" => $weather->weather_icon,
                    ];
                }
            } catch (\Exception $e) {
                foreach ($weathers as $weather) {
                    $return_response[] = [
                        "city_id"     => $weather->city_id,
                        "city_name"   => $weather->city_name,
                        "temp"        => $weather->temp,
                        "humidity"    => $weather->humidity,
                        "wind_speed"  => $weather->wind_speed,
                        "cloudiness"  => $weather->cloudiness,
                        "weather_id"  => $weather->weather_id,
                        "weather_icon" => $weather->weather_icon,
                    ];
                }
            }
        } else {
            foreach ($weathers as $weather) {
                $return_response[] = [
                    "city_id"     => $weather->city_id,
                    "city_name"   => $weather->city_name,
                    "temp"        => $weather->temp,
                    "humidity"    => $weather->humidity,
                    "wind_speed"  => $weather->wind_speed,
                    "cloudiness"  => $weather->cloudiness,
                    "weather_id"  => $weather->weather_id,
                    "weather_icon" => $weather->weather_icon,
                ];
            }
        }

        return response()->json([
            "weather" => $return_response
        ], 200);
    }



    function createMaps(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nama_alamat_id' => 'nullable|string|max:255',
            'nama_alamat_en' => 'nullable|string|max:255',
            'link_alamat' => [
                'nullable',
                'url',
                'max:255',
                'regex:/^https?:\/\/maps\.app\.goo\.gl/'
            ],
        ]);


        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }
        $filledInputs = collect($request->only([
            'nama_alamat_id',
            'nama_alamat_en',
            'link_alamat'
        ]))->filter(function ($value) {
            return !is_null($value) && $value !== '';
        });
        $maps = Alamat::create($filledInputs->toArray());

        return response()->json([
            "maps" => $maps,
            "message" => "Data berhasil disimpan"
        ], 200);
    }

    public function createCarousel(Request $request)
    {
        $validator = Validator::make($request->all(), [
            "image_carousel" => "required|image|mimes:jpg,jpeg,png,webp|max:5120",
            "text_carousel_id" => "required|string|max:255",
            "text_carousel_en" => "required|string|max:255",
            "body_text_id" => "required|string|max:255",
            "body_text_en" => "required|string|max:255",
        ]);

        if ($validator->fails()) {
            return response()->json([
                "error" => $validator->errors()
            ], 422);
        }
        $imageName = null;

        if ($request->hasFile('image_carousel')) {
            $file = $request->file('image_carousel');
            $extension = $file->getClientOriginalExtension();
            $imageName = time() . "_" . Str::random(10) . "." . $extension;
            $simpan = public_path('Carousel');
            $file->move($simpan, $imageName);
        }
        $carousel = Carousel::create([
            "image_carousel" => $imageName,
            "text_carousel_id" => $request->text_carousel_id,
            "text_carousel_en" => $request->text_carousel_en,
            "body_text_id" => $request->body_text_id,
            "body_text_en" => $request->body_text_en
        ]);

        return response()->json([
            "carousel" => $carousel
        ], 201);
    }

    function createKarir(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'category' => "required|in:profesional,magang",
            'nama_perusahaan' => 'required|string|max:255',
            'posisi_id' => 'required|string|max:255',
            'posisi_en' => 'required|string|max:255',
            'lokasi_id' => 'required|string|max:255',
            'lokasi_en' => 'required|string|max:255',
            'syarat_id' => 'required|string',
            'syarat_en' => 'required|string',
            'deskripsi_id' => 'required|string',
            'deskripsi_en' => 'required|string',
            'deadline' => 'required|date|after_or_equal:today',
        ]);

        if ($validator->fails()) {
            return response()->json([
                "msg" => $validator->errors(),
            ], 422);
        }

        $karir = Karir::create([
            'uuid' => Str::uuid(),
            'category' => $request->category,
            'nama_perusahaan' => $request->nama_perusahaan,
            'posisi_id' => $request->posisi_id,
            'posisi_en' => $request->posisi_en,
            'lokasi_id' => $request->lokasi_id,
            'lokasi_en' => $request->lokasi_en,
            'syarat_id' => $request->syarat_id,
            'syarat_en' => $request->syarat_en,
            'deskripsi_id' => $request->deskripsi_id,
            'deskripsi_en' => $request->deskripsi_en,
            'deadline' => $request->deadline,
        ]);

        return response()->json([
            "karir" => $karir
        ], 200);
    }

    function createkontak(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:250',
            'kepada' => 'required|string|max:250',
            'noTelp' => 'required|string|max:20',
            'subject' => 'required|string|max:300',
            'pesan' => 'required',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => $validator->errors()
            ], 422);
        }
        $kontak = Kontak::create([
            'name' => $request->name,
            'kepada' => $request->kepada,
            'noTelp' => $request->noTelp,
            'subject' => $request->subject,
            'pesan' => $request->pesan,
        ]);

        return response()->json([
            'kontak' => $kontak
        ], 200);
    }

    public function createTataKelola(Request $request)
    {
        $validate = Validator::make($request->all(), [
            'category' => 'required|in:kodeEtik,kebijakanPelapor,kebijakanKeberagaman,antiSuap',
            'fotoSampul' => 'required|image|mimes:jpeg,png,jpg,gif,svg|max:5120',
            'pdf' => 'nullable|mimes:pdf|max:10240',
            'deskripKebijakan' => 'required|string',
        ]);
        if ($validate->fails()) {
            return response()->json([
                'error' => $validate->errors(),
            ], 422);
        }
        $namaFoto = null;
        $namaFile = null;
        if ($request->hasFile('fotoSampul')) {
            $foto = $request->file('fotoSampul');
            $extFoto = $foto->getClientOriginalExtension();
            $namaFoto = time() . '_' . Str::random(10) . '.' . $extFoto;
            $lokasiPath = public_path('TataKelola/image');
            $foto->move($lokasiPath, $namaFoto);
        }
        if ($request->hasFile('pdf')) {
            $filePdf = $request->file('pdf');
            $extPdf = $filePdf->getClientOriginalExtension();
            $namaFile = time() . '_' . Str::random(10) . '.' . $extPdf;

            $tempatSimpan = public_path('TataKelola/pdf');
            $filePdf->move($tempatSimpan, $namaFile);
        }
        $tataKelola = TataKelola::create([
            'category'          => $request->category,
            'fotoSampul'        => $namaFoto,
            'pdf'               => $namaFile,
            'deskripKebijakan'  => $request->deskripKebijakan,
        ]);

        return response()->json([
            'msg' => 'Berhasil Menambahkan Data Tata Kelola',
            'tataKelola' => $tataKelola,
        ], 201);
    }

    public function createGisMap(Request $request)
    {
        $request->validate([
            'nama_peta'     => 'required|string|max:255',
            'deskrip_peta'  => 'required|string',
            'nama_layer'    => 'required|string|max:255',
            'geojson'       => 'required',
            'location_id'   => 'nullable|integer|exists:locations,id',
            'location_name' => 'nullable|string|max:255',
        ]);

        $locationId = $request->location_id;
        $locationName = $request->location_name;

        // Jika location_id kosong tapi location_name diisi (input lokasi baru)
        if (!$locationId && $request->filled('location_name')) {
            $location = Locations::firstOrCreate([
                'name' => trim($request->location_name),
            ]);

            $locationId = $location->id;
            $locationName = $location->name;
        }

        $map = Maps::create([
            'uuid'          => (string) Str::uuid(),
            'nama_peta'     => $request->nama_peta,
            'deskrip_peta'  => $request->deskrip_peta,
            'location_id'   => $locationId,
            'location_name' => $locationName,
        ]);

        $map->load('layers');

        return response()->json([
            'message' => 'Peta dan layer pertama berhasil dibuat.',
            'data'    => $map
        ], 201);
    }

    function createLayer(Request $request, $map_id)
    {
        $request->validate([
            'nama_layer' => 'required|string|max:255',
            'geojson'    => 'required',
        ]);
        $map = Maps::findOrFail($map_id);
        $layer = Layer::create([
            'map_id'     => $map->id,
            'nama_layer' => $request->nama_layer,
            'geojson'    => $request->geojson,
        ]);

        return response()->json([
            'message' => 'Layer baru berhasil ditambahkan ke peta ' . $map->nama_peta,
            'data'    => $layer,
        ], 201);
    }
    function createLocations(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255'
        ]);

        $data = Locations::create([
            'name' => $request->name
        ]);

        return response()->json([
            'message' => 'Data Berhasil Di Buat',
            'location' => $data
        ], 200);
    }
}
