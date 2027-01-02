package app.web.phonebook_by_samiul.twa;

import android.app.Activity;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.telecom.Call;
import android.telecom.VideoProfile;
import android.view.Gravity;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

public class InCallActivity extends Activity {
    public static InCallActivity instance;
    private TextView statusView;
    private Button answerBtn;
    private Button rejectBtn;
    private Button endBtn;

    private final Call.Callback callback = new Call.Callback() {
        @Override
        public void onStateChanged(Call call, int state) {
            runOnUiThread(() -> updateUi());
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        instance = this;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
        }

        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setGravity(Gravity.CENTER);
        int pad = (int) (24 * getResources().getDisplayMetrics().density);
        layout.setPadding(pad, pad, pad, pad);

        TextView numberView = new TextView(this);
        numberView.setText(getNumber());
        numberView.setTextSize(28);
        numberView.setGravity(Gravity.CENTER);
        layout.addView(numberView);

        statusView = new TextView(this);
        statusView.setTextSize(16);
        statusView.setGravity(Gravity.CENTER);
        layout.addView(statusView);

        answerBtn = new Button(this);
        answerBtn.setText("Answer");
        answerBtn.setOnClickListener(v -> {
            Call c = PhonebookInCallService.currentCall;
            if (c != null) c.answer(VideoProfile.STATE_AUDIO_ONLY);
        });
        layout.addView(answerBtn);

        rejectBtn = new Button(this);
        rejectBtn.setText("Reject");
        rejectBtn.setOnClickListener(v -> {
            Call c = PhonebookInCallService.currentCall;
            if (c != null) c.reject(false, null);
        });
        layout.addView(rejectBtn);

        endBtn = new Button(this);
        endBtn.setText("End call");
        endBtn.setOnClickListener(v -> {
            Call c = PhonebookInCallService.currentCall;
            if (c != null) c.disconnect();
        });
        layout.addView(endBtn);

        setContentView(layout);
        Call c = PhonebookInCallService.currentCall;
        if (c != null) c.registerCallback(callback);
        updateUi();
    }

    private String getNumber() {
        Call c = PhonebookInCallService.currentCall;
        if (c != null && c.getDetails() != null && c.getDetails().getHandle() != null) {
            Uri handle = c.getDetails().getHandle();
            String part = handle.getSchemeSpecificPart();
            if (part != null && !part.isEmpty()) return part;
        }
        return "Unknown";
    }

    private void updateUi() {
        Call c = PhonebookInCallService.currentCall;
        if (c == null) {
            finish();
            return;
        }
        int state = c.getState();
        boolean ringing = state == Call.STATE_RINGING;
        answerBtn.setVisibility(ringing ? Button.VISIBLE : Button.GONE);
        rejectBtn.setVisibility(ringing ? Button.VISIBLE : Button.GONE);
        endBtn.setVisibility(ringing ? Button.GONE : Button.VISIBLE);
        statusView.setText(stateText(state));
    }

    private String stateText(int state) {
        switch (state) {
            case Call.STATE_RINGING: return "Incoming call";
            case Call.STATE_DIALING: return "Calling...";
            case Call.STATE_ACTIVE: return "In call";
            case Call.STATE_HOLDING: return "On hold";
            case Call.STATE_DISCONNECTED: return "Call ended";
            case Call.STATE_CONNECTING: return "Connecting...";
            default: return "";
        }
    }

    @Override
    protected void onDestroy() {
        Call c = PhonebookInCallService.currentCall;
        if (c != null) c.unregisterCallback(callback);
        if (instance == this) instance = null;
        super.onDestroy();
    }
}
