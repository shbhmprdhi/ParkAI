package com.parkai.app;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.room.Entity;
import androidx.room.Index;
import androidx.room.PrimaryKey;

/** A manual session, distinct from future recognition events. Null openKey permits no-read tickets. */
@Entity(tableName = "local_sessions", indices = {
    @Index(value = {"workspace", "openKey"}, unique = true),
    @Index(value = {"workspace", "entryMs"})
})
public class LocalSession {
    @PrimaryKey @NonNull public String id = "";
    @NonNull public String workspace = "";
    @NonNull public String plate = "";
    @Nullable public String openKey;
    public long entryMs;
    public long ratePaise;
    public long graceMinutes;
    public long capPaise;
    public int tariffVersion = 1;
    @NonNull public String status = "active";
    @Nullable public Long feePaise;
    @Nullable public Long quotedAt;
    @Nullable public Long paidAt;
    @Nullable public Long closedAt;
    @NonNull public String settlement = "pending";
    @Nullable public Long reviewedAt;
    public long revision = 1;
}
