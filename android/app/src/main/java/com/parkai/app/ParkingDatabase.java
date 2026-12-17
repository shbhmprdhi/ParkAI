package com.parkai.app;

import androidx.room.Database;
import androidx.room.RoomDatabase;

@Database(entities = {LocalSession.class}, version = 2, exportSchema = true)
public abstract class ParkingDatabase extends RoomDatabase {
    public static final androidx.room.migration.Migration FROM_1 =
        new androidx.room.migration.Migration(1, 2) {
            @Override public void migrate(@androidx.annotation.NonNull androidx.sqlite.db.SupportSQLiteDatabase db) {
                db.execSQL("ALTER TABLE local_sessions ADD COLUMN reviewedAt INTEGER");
            }
        };

    public abstract LocalSessionDao sessions();
}
