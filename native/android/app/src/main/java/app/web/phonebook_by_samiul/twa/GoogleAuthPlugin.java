package app.web.phonebook_by_samiul.twa;

import android.app.Activity;
import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.auth.api.signin.GoogleSignIn;
import com.google.android.gms.auth.api.signin.GoogleSignInAccount;
import com.google.android.gms.auth.api.signin.GoogleSignInClient;
import com.google.android.gms.auth.api.signin.GoogleSignInOptions;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.tasks.Task;

@CapacitorPlugin(name = "GoogleAuthPlugin")
public class GoogleAuthPlugin extends Plugin {

    @PluginMethod
    public void signIn(PluginCall call) {
        GoogleSignInOptions gso = new GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
                .requestIdToken(getContext().getString(R.string.web_client_id))
                .requestEmail()
                .setAccountName(null)
                .build();
        GoogleSignInClient client = GoogleSignIn.getClient(getActivity(), gso);
        try {
            client.signOut().addOnCompleteListener(t1 -> {
                try {
                    if (getActivity() == null) { call.reject("App not ready, try again"); return; }
                    Intent intent = client.getSignInIntent();
                    getActivity().runOnUiThread(() -> {
                        try { startActivityForResult(call, intent, "signInResult"); }
                        catch (Exception e) { call.reject("Google sign-in failed: " + e.getMessage()); }
                    });
                } catch (Exception e) { call.reject("Google sign-in failed: " + e.getMessage()); }
            });
        } catch (Exception e) { call.reject("Google sign-in failed: " + e.getMessage()); }
    }

    @ActivityCallback
    public void signInResult(PluginCall call, androidx.activity.result.ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            call.reject("Google sign-in cancelled");
            return;
        }
        try {
            Task<GoogleSignInAccount> task =
                    GoogleSignIn.getSignedInAccountFromIntent(result.getData());
            GoogleSignInAccount account = task.getResult(ApiException.class);
            if (account == null || account.getIdToken() == null) { call.reject("Google sign-in failed: no token"); return; }
            JSObject ret = new JSObject();
            ret.put("idToken", account.getIdToken());
            ret.put("email", account.getEmail());
            ret.put("name", account.getDisplayName());
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Google sign-in failed: " + e.getMessage());
        }
    }
}
