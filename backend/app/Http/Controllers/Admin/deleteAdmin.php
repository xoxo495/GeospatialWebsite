<?php

namespace App\Http\Controllers\Admin;

use App\Models\PDF;
use App\Models\Bisnis;
use App\Models\Sosial;
use App\Models\Youtube;
use App\Models\Instagram;
use Illuminate\Http\Request;
use App\Models\BeritaTerkini;
use App\Models\ImageLingkungan;
use App\Models\DeskripLingkungan;
use App\Http\Controllers\Controller;
use App\Models\Alamat;
use App\Models\Carousel;
use App\Models\Galeri;
use App\Models\Karir;
use App\Models\Kontak;
use App\Models\Layer;
use App\Models\Locations;
use App\Models\Maps;
use App\Models\TataKelola;
use Illuminate\Support\Facades\File;

class deleteAdmin extends Controller
{
    function deleteBisnis($uuid)
    {
        $bisnis =  Bisnis::where('uuid', $uuid)->firstOrFail();
        $bisnis->delete();

        return response()->json([
            'msg' => 'Berhasil Delete Data',
        ], 200);
    }

    function deleteBerita($uuid)
    {
        $berita = BeritaTerkini::where('uuid', $uuid)->firstOrFail();

        if ($berita->image_berita) {
            $imagePath = public_path('Berita/' . $berita->image_berita);
            if (file_exists($imagePath)) {
                unlink($imagePath);
            }
        }
        $berita->delete();

        return response()->json([
            'msg' => 'Data berhasil terhapus'
        ], 200);
    }

    function deleteDesling($uuid)
    {
        $deskripsi = DeskripLingkungan::where('uuid', $uuid)->firstOrFail();

        $deskripsi->delete();

        return response()->json([
            'msg' => 'Data Berhasil Terhapus'
        ]);
    }

    function deleteImgLing($uuid)
    {
        $imgLing = ImageLingkungan::where('uuid', $uuid)->firstOrFail();
        if ($imgLing->image_lingkungan) {
            $imagePath = public_path('Lingkungan/' . $imgLing->image_lingkungan);
            if (file_exists($imagePath)) {
                unlink($imagePath);
            }
        }
        $imgLing->delete();

        return response()->json([
            'msg' => 'Berhasil Delete Data'
        ], 200);
    }

    public function deleteSosial($uuid)
    {
        $sosial = Sosial::where('uuid', $uuid)->firstOrFail();
        $imagePath = public_path('sosial/' . $sosial->imageSosial);
        if (File::exists($imagePath)) {
            File::delete($imagePath);
        }
        $sosial->delete();

        return response()->json([
            'msg' => 'Berhasil Menghapus Data'
        ], 200);
    }

    function deleteInstagram($uuid)
    {
        $instagram = Instagram::where('uuid', $uuid)->firstOrFail();
        $instagram->delete();

        return response()->json([
            'msg' => 'Berhasil Menghapus Data'
        ], 200);
    }

    function deleteYoutube($uuid)
    {
        $youtube = Youtube::where('uuid', $uuid)->firstOrFail();
        $youtube->delete();

        return response()->json([
            'msg' => 'Berhasil Menghapus Data'
        ], 200);
    }

    function deletePdf($uuid)
    {
        $pdf = PDF::where('uuid', $uuid)->firstOrFail();
        $filePath = public_path('pdf/' . $pdf->stored_name);


        if (File::exists($filePath)) {
            File::delete($filePath);
        }
        $pdf->delete();
        return response()->json([
            "msg" => "Berhasil Menghapus Data"
        ], 200);
    }

    public function deleteDokumentasi($uuid)
    {
        $galeri = Galeri::where('uuid', $uuid)->firstOrFail();
        $imagePath = public_path('Galeri/' . $galeri->foto_galeri);
        if (File::exists($imagePath)) {
            File::delete($imagePath);
        }
        $galeri->delete();

        return response()->json([
            "msg" => "Berhasil Menghapus Data"
        ], 200);
    }

    function deleteMaps($uuid)
    {
        $maps = Alamat::where('uuid', $uuid)->firstOrFail();
        $maps->forceDelete();

        return response()->json([
            "msg" => "Berhasil Menghapus Data"
        ], 200);
    }

    function deleteCarousel($uuid)
    {
        $carousel = Carousel::where('uuid', $uuid)->firstOrFail();

        if (!empty($carousel->image)) {
            $imagePath = public_path('Carousel/' . $carousel->image);

            if (file_exists($imagePath) && is_file($imagePath)) {
                unlink($imagePath);
            }
        }

        $carousel->delete();

        return response()->json([
            "msg" => "Data Terhapus"
        ], 200);
    }

    function deleteKarir($uuid)
    {
        $karir = Karir::where('uuid', $uuid);
        $karir->delete();

        return response()->json([
            "msg" => "Berhasil di hapus"
        ], 200);
    }

    function deleteKontak($uuid)
    {
        $kontak = Kontak::where('uuid', $uuid);
        $kontak->delete();

        return response()->json([
            'msg' => 'Data Berhasil di Hapus',
        ], 200);
    }

    function deleteTataKelola($uuid)
    {
        $tataKelola = TataKelola::where('uuid', $uuid)->firstOrFail();
        if ($tataKelola->fotoSampul) {
            $nama_path = public_path('TataKelola/image/' . $tataKelola->fotoSampul);
            if (File::exists($nama_path)) {
                File::delete($nama_path);
            }
        }
        if ($tataKelola->pdf) {
            $nama_path_pdf = public_path('TataKelola/pdf/' . $tataKelola->pdf);
            if (File::exists($nama_path_pdf)) {
                File::delete($nama_path_pdf);
            }
        }
        $tataKelola->delete();
        return response()->json([
            'tataKelola' => $tataKelola
        ], 200);
    }

    function deleteGis($id)
    {
        $map = Maps::with('layers')->where('id', $id)->first();
        if (!$map) {
            return response()->json([
                'message' => 'Data peta tidak ditemukan.'
            ], 404);
        }
        foreach ($map->layers as $layer) {
            $layer->delete();
        }
        $map->delete();

        return response()->json([
            'message' => 'Data peta dan layer terkait berhasil dihapus.',
        ], 200);
    }

    public function deleteLayer($id)
    {
        $layer = Layer::findOrFail($id);
        $layer->delete();

        return response()->json([
            'message' => 'Data layer berhasil dihapus.',
            'deleted_id' => $id
        ], 200);
    }

    public function deleteLocation($id)
    {
        $data = Locations::findOrFail($id);
        $data->delete();

        return response()->json([
            'message' => 'Data Location Berhasil di Hapus.',
        ], 200);
    }
}
