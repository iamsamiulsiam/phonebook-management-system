package app.web.phonebook_by_samiul.twa;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.media.AudioManager;
import android.media.MediaRecorder;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.ContactsContract;
import android.telecom.Call;
import android.telecom.CallAudioState;
import android.telecom.VideoProfile;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.GridLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import java.io.File;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class InCallActivity extends Activity {
    public static InCallActivity instance;

    private TextView nameView, numberView, statusView, timerView, dtmfView;
    private Button answerBtn, rejectBtn, muteRingerBtn;
    private Button endBtn, keypadBtn, muteBtn, speakerBtn, holdBtn, recordBtn;
    private LinearLayout activeControls, ringingControls;
    private GridLayout keypadGrid;

    private boolean muted = false, speaker = false, recording = false, keypadShown = false;
    private MediaRecorder recorder;
    private File recordFile;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private long activeSince = 0;

    private final Call.Callback callback = new Call.Callback() {
        @Override public void onStateChanged(Call call, int state) {
            runOnUiThread(() -> updateUi());
        }
        @Override public void onDetailsChanged(Call call, Call.Details details) {
            runOnUiThread(() -> updateUi());
        }
    };

    private final Runnable timerTick = new Runnable() {
        @Override public void run() {
            try {
                Call c = PhonebookInCallService.currentCall;
                if (c != null && c.getState() == Call.STATE_ACTIVE) {
                    long start = 0;
                    try { start = c.getDetails().getConnectTimeMillis(); } catch (Exception ignored) {}
                    if (start <= 0) start = activeSince;
                    if (start > 0) {
                        long s = Math.max(0, (System.currentTimeMillis() - start) / 1000);
                        timerView.setText(String.format(Locale.US, "%02d:%02d", s / 60, s % 60));
                    }
                }
            } catch (Exception ignored) {}
            handler.postDelayed(this, 500);
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        instance = this;
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                setShowWhenLocked(true);
                setTurnScreenOn(true);
            }
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        } catch (Exception ignored) {}
        buildUi();
        Call c = PhonebookInCallService.currentCall;
        if (c != null) { try { c.registerCallback(callback); } catch (Exception ignored) {} }
        handler.post(timerTick);
        updateUi();
    }

    @Override
    protected void onNewIntent(android.content.Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        updateUi();
    }

    private int dp(int v) { return (int) (v * getResources().getDisplayMetrics().density); }

    private Button makeBtn(String text, int bg) {
        Button b = new Button(this);
        b.setText(text);
        b.setTextColor(Color.WHITE);
        b.setTextSize(15);
        GradientDrawable d = new GradientDrawable();
        d.setColor(bg);
        d.setCornerRadius(dp(28));
        b.setBackground(d);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, dp(56), 1f);
        lp.setMargins(dp(6), dp(6), dp(6), dp(6));
        b.setLayoutParams(lp);
        return b;
    }

    private LinearLayout row(Button... btns) {
        LinearLayout r = new LinearLayout(this);
        r.setOrientation(LinearLayout.HORIZONTAL);
        for (Button b : btns) r.addView(b);
        return r;
    }

    private void buildUi() {
        ScrollView scroll = new ScrollView(this);
        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setGravity(Gravity.CENTER_HORIZONTAL);
        layout.setPadding(dp(24), dp(40), dp(24), dp(24));
        layout.setBackgroundColor(Color.parseColor("#0b1020"));
        scroll.addView(layout);

        nameView = new TextView(this);
        nameView.setTextSize(30); nameView.setTextColor(Color.WHITE);
        nameView.setGravity(Gravity.CENTER);
        layout.addView(nameView);

        numberView = new TextView(this);
        numberView.setTextSize(18); numberView.setTextColor(Color.parseColor("#aab4d4"));
        numberView.setGravity(Gravity.CENTER);
        layout.addView(numberView);

        statusView = new TextView(this);
        statusView.setTextSize(16); statusView.setTextColor(Color.parseColor("#7ee2a8"));
        statusView.setGravity(Gravity.CENTER);
        statusView.setPadding(0, dp(10), 0, 0);
        layout.addView(statusView);

        timerView = new TextView(this);
        timerView.setTextSize(20); timerView.setTextColor(Color.WHITE);
        timerView.setGravity(Gravity.CENTER);
        layout.addView(timerView);

        dtmfView = new TextView(this);
        dtmfView.setTextSize(18); dtmfView.setTextColor(Color.WHITE);
        dtmfView.setGravity(Gravity.CENTER);
        layout.addView(dtmfView);

        // DTMF keypad (hidden until toggled)
        keypadGrid = new GridLayout(this);
        keypadGrid.setColumnCount(3);
        keypadGrid.setVisibility(View.GONE);
        String[] keys = {"1","2","3","4","5","6","7","8","9","*","0","#"};
        for (String k : keys) {
            Button kb = new Button(this);
            kb.setText(k); kb.setTextSize(22); kb.setTextColor(Color.WHITE);
            GradientDrawable d = new GradientDrawable();
            d.setColor(Color.parseColor("#1c2745")); d.setCornerRadius(dp(32));
            kb.setBackground(d);
            GridLayout.LayoutParams lp = new GridLayout.LayoutParams();
            lp.width = dp(84); lp.height = dp(64);
            lp.setMargins(dp(6), dp(6), dp(6), dp(6));
            kb.setLayoutParams(lp);
            kb.setOnClickListener(v -> sendDtmf(k.charAt(0)));
            keypadGrid.addView(kb);
        }
        layout.addView(keypadGrid);

        // Active / outgoing controls
        activeControls = new LinearLayout(this);
        activeControls.setOrientation(LinearLayout.VERTICAL);
        muteBtn = makeBtn("Mute", 0xFF1c2745);
        speakerBtn = makeBtn("Speaker", 0xFF1c2745);
        keypadBtn = makeBtn("Keypad", 0xFF1c2745);
        holdBtn = makeBtn("Hold", 0xFF1c2745);
        recordBtn = makeBtn("● Record", 0xFF1c2745);
        endBtn = makeBtn("End call", 0xFFd93025);
        muteBtn.setOnClickListener(v -> toggleMute());
        speakerBtn.setOnClickListener(v -> toggleSpeaker());
        keypadBtn.setOnClickListener(v -> {
            keypadShown = !keypadShown;
            keypadGrid.setVisibility(keypadShown ? View.VISIBLE : View.GONE);
        });
        holdBtn.setOnClickListener(v -> toggleHold());
        recordBtn.setOnClickListener(v -> toggleRecord());
        endBtn.setOnClickListener(v -> {
            stopRecording(false);
            Call c = PhonebookInCallService.currentCall;
            try { if (c != null) c.disconnect(); } catch (Exception ignored) {}
        });
        activeControls.addView(row(muteBtn, speakerBtn, keypadBtn));
        activeControls.addView(row(holdBtn, recordBtn));
        activeControls.addView(row(endBtn));
        layout.addView(activeControls);

        // Incoming ringing controls
        ringingControls = new LinearLayout(this);
        ringingControls.setOrientation(LinearLayout.VERTICAL);
        answerBtn = makeBtn("Answer", 0xFF1e8e3e);
        rejectBtn = makeBtn("Reject", 0xFFd93025);
        muteRingerBtn = makeBtn("Mute ringer", 0xFF1c2745);
        answerBtn.setOnClickListener(v -> {
            Call c = PhonebookInCallService.currentCall;
            try { if (c != null) c.answer(VideoProfile.STATE_AUDIO_ONLY); } catch (Exception ignored) {}
        });
        rejectBtn.setOnClickListener(v -> {
            Call c = PhonebookInCallService.currentCall;
            try { if (c != null) c.reject(false, null); } catch (Exception ignored) {}
        });
        muteRingerBtn.setOnClickListener(v -> {
            try {
                AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
                if (am != null) am.adjustStreamVolume(AudioManager.STREAM_RING,
                        AudioManager.ADJUST_MUTE, 0);
                toast("Ringer muted");
            } catch (Exception e) { toast("Could not mute ringer"); }
        });
        ringingControls.addView(row(rejectBtn, answerBtn));
        ringingControls.addView(row(muteRingerBtn));
        layout.addView(ringingControls);

        setContentView(scroll);
    }

    private String getNumber() {
        try {
            Call c = PhonebookInCallService.currentCall;
            if (c != null && c.getDetails() != null && c.getDetails().getHandle() != null) {
                String part = c.getDetails().getHandle().getSchemeSpecificPart();
                if (part != null && !part.isEmpty()) return Uri.decode(part);
            }
        } catch (Exception ignored) {}
        return "Unknown";
    }

    private String lookupName(String number) {
        try {
            if (Build.VERSION.SDK_INT >= 23 &&
                checkSelfPermission(Manifest.permission.READ_CONTACTS) != PackageManager.PERMISSION_GRANTED)
                return null;
            Uri uri = Uri.withAppendedPath(ContactsContract.PhoneLookup.CONTENT_FILTER_URI,
                    Uri.encode(number));
            Cursor cur = getContentResolver().query(uri,
                    new String[]{ContactsContract.PhoneLookup.DISPLAY_NAME}, null, null, null);
            if (cur != null) {
                String name = null;
                if (cur.moveToFirst()) name = cur.getString(0);
                cur.close();
                return name;
            }
        } catch (Exception ignored) {}
        return null;
    }

    private void updateUi() {
        try {
            Call c = PhonebookInCallService.currentCall;
            if (c == null) { finishSoon(); return; }
            int state = c.getState();
            String number = getNumber();
            String name = lookupName(number);
            nameView.setText(name != null && !name.isEmpty() ? name : number);
            numberView.setText(name != null && !name.isEmpty() ? number : "");
            boolean ringing = state == Call.STATE_RINGING;
            ringingControls.setVisibility(ringing ? View.VISIBLE : View.GONE);
            activeControls.setVisibility(ringing ? View.GONE : View.VISIBLE);
            statusView.setText(stateText(state));
            if (state == Call.STATE_ACTIVE && activeSince == 0)
                activeSince = System.currentTimeMillis();
            if (state != Call.STATE_ACTIVE) timerView.setText("");
            // Hold only if supported
            try {
                int caps = c.getDetails().getCallCapabilities();
                boolean canHold = (caps & Call.Details.CAPABILITY_HOLD) != 0
                        || (caps & Call.Details.CAPABILITY_SUPPORT_HOLD) != 0;
                holdBtn.setVisibility(canHold ? View.VISIBLE : View.GONE);
                holdBtn.setText(state == Call.STATE_HOLDING ? "Unhold" : "Hold");
            } catch (Exception ignored) { holdBtn.setVisibility(View.GONE); }
            if (state == Call.STATE_DISCONNECTED) {
                stopRecording(false);
                statusView.setText("Call ended");
                finishSoon();
            }
            refreshAudioUi();
        } catch (Exception ignored) {}
    }

    public void refreshAudioUi() {
        runOnUiThread(() -> {
            try {
                PhonebookInCallService svc = PhonebookInCallService.instance;
                if (svc != null && svc.getCallAudioState() != null) {
                    muted = svc.getCallAudioState().isMuted();
                    speaker = svc.getCallAudioState().getRoute() == CallAudioState.ROUTE_SPEAKER;
                }
                muteBtn.setText(muted ? "Unmute" : "Mute");
                speakerBtn.setText(speaker ? "Earpiece" : "Speaker");
            } catch (Exception ignored) {}
        });
    }

    public void onCallRemovedUi() {
        runOnUiThread(() -> {
            stopRecording(false);
            try { statusView.setText("Call ended"); } catch (Exception ignored) {}
            finishSoon();
        });
    }

    private void finishSoon() {
        handler.postDelayed(() -> { try { finish(); } catch (Exception ignored) {} }, 1200);
    }

    private void toggleMute() {
        try {
            PhonebookInCallService svc = PhonebookInCallService.instance;
            muted = !muted;
            if (svc != null) svc.setMuted(muted);
            else {
                AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
                if (am != null) am.setMicrophoneMute(muted);
            }
            muteBtn.setText(muted ? "Unmute" : "Mute");
        } catch (Exception e) { toast("Mute not available"); }
    }

    private void toggleSpeaker() {
        try {
            PhonebookInCallService svc = PhonebookInCallService.instance;
            speaker = !speaker;
            if (svc != null) svc.setAudioRoute(speaker
                    ? CallAudioState.ROUTE_SPEAKER : CallAudioState.ROUTE_EARPIECE);
            else {
                AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
                if (am != null) am.setSpeakerphoneOn(speaker);
            }
            speakerBtn.setText(speaker ? "Earpiece" : "Speaker");
        } catch (Exception e) { toast("Speaker not available"); }
    }

    private void toggleHold() {
        try {
            Call c = PhonebookInCallService.currentCall;
            if (c == null) return;
            if (c.getState() == Call.STATE_HOLDING) c.unhold(); else c.hold();
        } catch (Exception e) { toast("Hold not supported"); }
    }

    private void sendDtmf(char digit) {
        try {
            dtmfView.setText(dtmfView.getText().toString() + digit);
            Call c = PhonebookInCallService.currentCall;
            if (c != null) {
                c.playDtmfTone(digit);
                handler.postDelayed(() -> {
                    try { c.stopDtmfTone(); } catch (Exception ignored) {}
                }, 200);
            }
        } catch (Exception ignored) {}
    }

    // Best-effort recording. Modern Android restricts capturing the other
    // party; this may record only the mic or silence on many phones.
    private void toggleRecord() {
        if (recording) { stopRecording(true); return; }
        try {
            if (Build.VERSION.SDK_INT >= 23 &&
                checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 42);
                toast("Allow microphone, then tap Record again");
                return;
            }
            File dir = new File(getExternalFilesDir(null), "recordings");
            if (!dir.exists()) dir.mkdirs();
            String ts = new SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(new Date());
            recordFile = new File(dir, "call_" + ts + ".m4a");
            recorder = Build.VERSION.SDK_INT >= 31 ? new MediaRecorder(this) : new MediaRecorder();
            recorder.setAudioSource(MediaRecorder.AudioSource.VOICE_COMMUNICATION);
            recorder.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
            recorder.setAudioEncoder(MediaRecorder.AudioEncoder.AAC);
            recorder.setAudioSamplingRate(44100);
            recorder.setAudioEncodingBitRate(128000);
            recorder.setOutputFile(recordFile.getAbsolutePath());
            recorder.prepare();
            recorder.start();
            recording = true;
            recordBtn.setText("■ Stop rec");
            toast("Recording… (other side may not be captured on this phone)");
        } catch (Exception e) {
            recording = false;
            try { if (recorder != null) recorder.release(); } catch (Exception ignored) {}
            recorder = null;
            recordBtn.setText("● Record");
            toast("Recording not supported on this device");
        }
    }

    private void stopRecording(boolean announce) {
        if (!recording && recorder == null) return;
        try { if (recorder != null) recorder.stop(); } catch (Exception ignored) {}
        try { if (recorder != null) recorder.release(); } catch (Exception ignored) {}
        recorder = null;
        boolean was = recording;
        recording = false;
        try { recordBtn.setText("● Record"); } catch (Exception ignored) {}
        if (announce && was && recordFile != null)
            toast("Saved: recordings/" + recordFile.getName());
    }

    private void toast(String msg) {
        try { Toast.makeText(this, msg, Toast.LENGTH_SHORT).show(); } catch (Exception ignored) {}
    }

    private String stateText(int state) {
        switch (state) {
            case Call.STATE_RINGING: return "Incoming call";
            case Call.STATE_DIALING: return "Calling…";
            case Call.STATE_ACTIVE: return "In call";
            case Call.STATE_HOLDING: return "On hold";
            case Call.STATE_DISCONNECTED: return "Call ended";
            case Call.STATE_CONNECTING: return "Connecting…";
            case Call.STATE_DISCONNECTING: return "Ending…";
            default: return "";
        }
    }

    @Override
    protected void onDestroy() {
        handler.removeCallbacks(timerTick);
        stopRecording(false);
        try {
            Call c = PhonebookInCallService.currentCall;
            if (c != null) c.unregisterCallback(callback);
        } catch (Exception ignored) {}
        if (instance == this) instance = null;
        super.onDestroy();
    }
}
