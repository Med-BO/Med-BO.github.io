import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppComponent } from './app.component';
import { TavernSceneComponent } from './tavern-scene/tavern-scene.component';

@NgModule({
  declarations: [AppComponent, TavernSceneComponent],
  imports: [BrowserModule],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
