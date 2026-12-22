<?php

namespace Database\Seeders;

use App\Enums\IdentityType;
use App\Enums\RoomStatus;
use App\Enums\UserRole;
use App\Models\Guest;
use App\Models\Room;
use App\Models\RoomType;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            [
                'name' => 'Super Admin',
                'email' => 'superadmin@staydirect.test',
                'role' => UserRole::SUPER_ADMIN,
                'phone' => '08110000001',
            ],
            [
                'name' => 'Admin Hotel',
                'email' => 'admin@staydirect.test',
                'role' => UserRole::ADMIN_HOTEL,
                'phone' => '08110000002',
            ],
            [
                'name' => 'Receptionist Staff',
                'email' => 'receptionist@staydirect.test',
                'role' => UserRole::RECEPTIONIST,
                'phone' => '08110000003',
            ],
            [
                'name' => 'Cashier Staff',
                'email' => 'cashier@staydirect.test',
                'role' => UserRole::CASHIER,
                'phone' => '08110000004',
            ],
            [
                'name' => 'Housekeeping Staff',
                'email' => 'housekeeping@staydirect.test',
                'role' => UserRole::HOUSEKEEPING,
                'phone' => '08110000005',
            ],
        ];

        foreach ($users as $userData) {
            User::updateOrCreate(
                ['email' => $userData['email']],
                [
                    'name' => $userData['name'],
                    'password' => Hash::make('password123'),
                    'role' => $userData['role'],
                    'phone' => $userData['phone'],
                    'is_active' => true,
                ]
            );
        }

        $standard = RoomType::updateOrCreate(
            ['slug' => 'standard'],
            [
                'name' => 'Standard Room',
                'description' => 'Kamar nyaman dengan fasilitas dasar lengkap.',
                'base_price' => 350000,
                'default_capacity' => 2,
                'facilities' => ['Wi-Fi', 'AC', 'TV', 'Hot Water'],
                'is_active' => true,
            ]
        );

        $deluxe = RoomType::updateOrCreate(
            ['slug' => 'deluxe'],
            [
                'name' => 'Deluxe Room',
                'description' => 'Kamar lebih luas dengan balkon dan pemandangan kota.',
                'base_price' => 500000,
                'default_capacity' => 2,
                'facilities' => ['Wi-Fi', 'AC', 'Smart TV', 'Mini Bar', 'Balcony'],
                'is_active' => true,
            ]
        );

        $suite = RoomType::updateOrCreate(
            ['slug' => 'suite'],
            [
                'name' => 'Executive Suite',
                'description' => 'Suite mewah dengan ruang tamu terpisah dan bathtub.',
                'base_price' => 950000,
                'default_capacity' => 4,
                'facilities' => ['Wi-Fi', 'AC', 'Smart TV', 'Mini Bar', 'Bathtub', 'Living Room'],
                'is_active' => true,
            ]
        );

        $rooms = [
            ['room_type_id' => $standard->id, 'room_number' => '101', 'floor' => 1, 'capacity' => 2, 'price_per_night' => 350000],
            ['room_type_id' => $standard->id, 'room_number' => '102', 'floor' => 1, 'capacity' => 2, 'price_per_night' => 350000],
            ['room_type_id' => $deluxe->id, 'room_number' => '201', 'floor' => 2, 'capacity' => 2, 'price_per_night' => 500000],
            ['room_type_id' => $deluxe->id, 'room_number' => '202', 'floor' => 2, 'capacity' => 3, 'price_per_night' => 550000],
            ['room_type_id' => $suite->id, 'room_number' => '301', 'floor' => 3, 'capacity' => 4, 'price_per_night' => 950000],
        ];

        foreach ($rooms as $roomData) {
            Room::updateOrCreate(
                ['room_number' => $roomData['room_number']],
                [
                    'room_type_id' => $roomData['room_type_id'],
                    'floor' => $roomData['floor'],
                    'capacity' => $roomData['capacity'],
                    'price_per_night' => $roomData['price_per_night'],
                    'room_status' => RoomStatus::AVAILABLE,
                ]
            );
        }

        Guest::updateOrCreate(
            ['phone' => '081234567890'],
            [
                'name' => 'Budi Santoso',
                'email' => 'budi@example.com',
                'identity_type' => IdentityType::KTP,
                'identity_number' => '3201010101900001',
                'address' => 'Jl. Sudirman No. 10, Jakarta',
                'nationality' => 'Indonesia',
            ]
        );
    }
}
