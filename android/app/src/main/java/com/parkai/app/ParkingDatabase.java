package com.parkai.app;

import androidx.room.Database;
import androidx.room.RoomDatabase;

@Database(entities = {LocalSession.class}, version = 1, exportSchema = true)
public abstract class ParkingDatabase extends RoomDatabase {
    public abstract LocalSessionDao sessions();
}
