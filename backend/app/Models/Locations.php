<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Locations extends Model
{
    protected $fillable = [
        'name'
    ];


    public function maps()
    {
        return $this->hasMany(Maps::class, 'location_id');
    }

    public function news()
    {
        return $this->hasMany(BeritaTerkini::class, 'location_id');
    }
}
