package com.parkai.app;

import androidx.room.Dao;
import androidx.room.Insert;
import androidx.room.Query;
import java.util.List;

@Dao
public interface LocalSessionDao {
    @Insert void insert(LocalSession row);
    @Query("SELECT * FROM local_sessions WHERE workspace=:workspace AND id=:id LIMIT 1")
    LocalSession find(String workspace, String id);
    @Query("SELECT * FROM local_sessions WHERE workspace=:workspace AND openKey=:plate LIMIT 1")
    LocalSession openPlate(String workspace, String plate);
    @Query("SELECT * FROM local_sessions WHERE workspace=:workspace AND (:query='' OR instr(plate,:query)>0 OR instr(upper(id),:query)>0) ORDER BY CASE WHEN status='closed' THEN 1 ELSE 0 END, entryMs DESC, id LIMIT 100 OFFSET :offset")
    List<LocalSession> search(String workspace, String query, int offset);
    @Query("SELECT count(*) FROM local_sessions WHERE workspace=:workspace AND status!='closed'")
    long openCount(String workspace);
    @Query("SELECT count(*) FROM local_sessions WHERE workspace=:workspace AND status='exit_pending'")
    long pendingCount(String workspace);
    @Query("SELECT count(*) FROM local_sessions WHERE workspace=:workspace AND entryMs>=:start AND entryMs<:end")
    long entries(String workspace,long start,long end);
    @Query("SELECT coalesce(sum(feePaise),0) FROM local_sessions WHERE workspace=:workspace AND paidAt>=:start AND paidAt<:end")
    long cash(String workspace,long start,long end);
    @Query("UPDATE local_sessions SET status='exit_pending',feePaise=:fee,quotedAt=:quoted,paidAt=:paid,settlement=:kind,revision=revision+1 WHERE workspace=:workspace AND id=:id AND status='active' AND revision=:revision")
    int settle(String workspace,String id,long revision,long fee,long quoted,long paid,String kind);
    @Query("UPDATE local_sessions SET status='closed',closedAt=:at,openKey=NULL,revision=revision+1 WHERE workspace=:workspace AND id=:id AND status='exit_pending' AND revision=:revision")
    int close(String workspace,String id,long revision,long at);
    @Query("SELECT count(*) FROM local_sessions WHERE workspace=:workspace AND plate=''")
    long unread(String workspace);
    @Query("SELECT * FROM local_sessions WHERE workspace=:workspace AND plate='' ORDER BY entryMs, id LIMIT 30 OFFSET :offset")
    List<LocalSession> unresolved(String workspace, int offset);
    @Query("UPDATE local_sessions SET plate=:plate,openKey=CASE WHEN status='closed' THEN NULL ELSE :plate END,reviewedAt=:at,revision=revision+1 WHERE workspace=:workspace AND id=:id AND plate='' AND revision=:revision")
    int resolve(String workspace, String id, long revision, String plate, long at);
}
