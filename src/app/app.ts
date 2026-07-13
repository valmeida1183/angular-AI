import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UserMessages } from './shared/user-messages/user-messages';
import { GlobalLoadingIndicator } from './shared/global-loading-indicator/global-loading-indicator';


@Component({
  selector: 'root',
  imports: [
    RouterOutlet,
    UserMessages,
    GlobalLoadingIndicator,
  ],
  templateUrl: './app.html'
})
export class App {

}
