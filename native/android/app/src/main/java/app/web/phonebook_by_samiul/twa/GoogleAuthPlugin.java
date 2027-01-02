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
    public void signIn(final PluginCall call) {
        try {
            if (getActivity() == null || getContext() == null) {
                call.reject("Sign-in error: app not ready, reopen app");
                return;
            }
            String webClientId = getContext().getString(R.string.web_client_id);
            GoogleSignInOptions gso = new GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
                    .requestIdToken(webClientId)
                    .requestEmail()
                    .build();
            final GoogleSignInClient client = GoogleSignIn.getClient(getContext(), gso);
            // signOut first so account picker shows; launch picker regardless of signOut result
            client.signOut().addOnCompleteListener(task -> launchPicker(call, client));
        } catch (Throwable e) {
            call.reject("Sign-in error: " + e.getClass().getSimpleName() + " " + e.getMessage());
        }
    }

    private void launchPicker(final PluginCall call, final GoogleSignInClient client) {
        try {
            final Activity activity = getActivity();
            if (activity == null) { call.reject("Sign-in error: app not ready, reopen app"); return; }
            final Intent intent = client.getSignInIntent();
            activity.runOnUiThread(() -> {
                try { startActivityForResult(call, intent, "signInResult"); }
                catch (Throwable e) { call.reject("Sign-in error: cannot open picker " + e.getMessage()); }
            });
        } catch (Throwable e) {
            call.reject("Sign-in error: " + e.getClass().getSimpleName() + " " + e.getMessage());
        }
    }

    @ActivityCallback
    public void signInResult(PluginCall call, androidx.activity.result.ActivityResult result) {
        if (call == null) return;
        try {
            if (result.getData() == null) {
                call.reject("Sign-in cancelled (code " + result.getResultCode() + ")");
                return;
            }
            Task<GoogleSignInAccount> task =
                    GoogleSignIn.getSignedInAccountFromIntent(result.getData());
            GoogleSignInAccount account = task.getResult(ApiException.class);
            if (account == null || account.getIdToken() == null) {
                call.reject("Sign-in error: no token returned");
                return;
            }
            JSObject ret = new JSObject();
            ret.put("idToken", account.getIdToken());
            ret.put("email", account.getEmail());
            ret.put("name", account.getDisplayName());
            call.resolve(ret);
        } catch (ApiException e) {
            // 10=developer error(SHA/package), 12501=cancelled, 7=network, 12500=failed
            call.reject("Sign-in error code " + e.getStatusCode() + ": " + e.getMessage());
        } catch (Throwable e) {
            call.reject("Sign-in error: " + e.getClass().getSimpleName() + " " + e.getMessage());
        }
    }
}
