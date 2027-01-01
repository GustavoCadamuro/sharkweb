package com.sharklab.app;

import android.app.job.JobParameters;
import android.app.job.JobService;

/** Rede de segurança do aviso de Pix: o Android chama de tempos em tempos, mesmo se o alarme cair. */
public class PixJob extends JobService {
    @Override
    public boolean onStartJob(final JobParameters p) {
        new Thread(() -> {
            try { PixWatch.check(getApplicationContext(), false); } catch (Throwable e) { android.util.Log.w(PixWatch.TAG, "tarefa", e); }
            jobFinished(p, false);
        }).start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters p) { return false; }
}
