<?php

namespace App\Models;

use Illuminate\Support\Str;
use Illuminate\Database\Eloquent\Model;

class BeritaTerkini extends Model
{
    protected $table = 'beritaTerkini';
    protected $fillable = [
        'image_berita',
        'judul_berita_id',
        'judul_berita_en',
        'deskripsi_berita_id',
        'deskripsi_berita_en',
        'uuid',
        'location_id',
        'location_name',
    ];

    public static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (empty($model->uuid)) {
                $model->uuid = (string) Str::uuid();
            }
        });
    }

    public function location_news()
    {
        return $this->belongsTo(Locations::class, 'location_id');
    }
}
